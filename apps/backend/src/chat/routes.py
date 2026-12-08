import asyncio
import time
from collections.abc import AsyncIterable
from datetime import timedelta
from typing import Annotated

from fastapi import APIRouter, Depends, Header, HTTPException
from fastapi.concurrency import run_in_threadpool
from fastapi.sse import EventSourceResponse, ServerSentEvent
from pydantic import BaseModel, StringConstraints
from sqlalchemy import delete, func, select
from sqlalchemy.orm import Session

from authentification.session import get_current_user
from infra.database import SessionLocal, get_db
from infra.models.identity import Ongoing_Service, Permission, Status, Users, List_Service
from infra.models.messaging import Message
from infra.rate_limit import hit_rate_limit

from service.services import EDIT_ROLES, get_user_role

router = APIRouter(prefix="/api/tickets", tags=["chat"])

CHAT_MESSAGES_PER_USER = (5, timedelta(minutes=1))  # 5 messages per users per minutes
STREAM_LIFETIME = 300  # seconds
DB = Annotated[Session, Depends(get_db)]
CurrentUser = Annotated[Users, Depends(get_current_user)]

TRANSITIONS: dict[str, set[str]] = {
    "demande": {"acceptee", "refusee"},
    "acceptee": {"cloturee", "demande"},
    "cloturee": {"acceptee"},
}

class StatusIn(BaseModel):
    status: Status



class MessageIn(BaseModel):
    """
    What the browser must send when posting a message
    """

    message: Annotated[
        str, StringConstraints(strip_whitespace=True, min_length=1, max_length=1000)
    ]


def check_access(db: Session, ticket_id: int, user: Users) -> Ongoing_Service:
    """
    Returns the ticket if the user is allowed to see it, otherwise raises a 404.
    """

    ticket = db.get(Ongoing_Service, ticket_id)
    if ticket is None:
        raise HTTPException(status_code=404)

    if ticket.client_id == user.user_id:
        return ticket

    permission = db.scalar(
        select(Permission).where(
            Permission.user_id == user.user_id,
            Permission.asso_id == ticket.asso_id,
        )
    )

    if permission is not None:
        return ticket

    raise HTTPException(status_code=404)


@router.get("/mine")
def my_tickets(db: DB, user: CurrentUser) -> list[dict]:
    query = (
        select(Ongoing_Service, List_Service.name)
        .join(List_Service, Ongoing_Service.type_service_id == List_Service.list_service_id)
        .where(Ongoing_Service.client_id == user.user_id)
        .order_by(Ongoing_Service.created_at.desc())
    )

    return [
        {
            "service_id": o.service_id,
            "service_name": name,
            "status": o.status,
            "context": o.context,
            "created_at": o.created_at,
        }
        for o, name in db.execute(query)
    ]

@router.post("/{ticket_id}/messages", status_code=204)
def send_message(ticket_id: int, body: MessageIn, db: DB, user: CurrentUser) -> None:
    ticket = check_access(db, ticket_id, user)
    if hit_rate_limit(db, f"chat:user:{user.user_id}", *CHAT_MESSAGES_PER_USER):
        raise HTTPException(429)

    db.add(
        Message(
            service_id=ticket.service_id, sender_id=user.user_id, message=body.message
        )
    )

    db.commit()


def fetch_messages(db: Session, ticket_id: int, last_id: int = 0) -> list[dict]:
    query = (
        select(Message, Users.first_name, Users.last_name)
        .join(Users, Message.sender_id == Users.user_id)
        .where(Message.service_id == ticket_id, Message.message_id > last_id)
        .order_by(Message.message_id)
    )

    return [
        {
            "id": m.message_id,
            "sender_id": str(m.sender_id),
            "sender_name": f"{first_name} {last_name}",
            "message": m.message,
            "date": m.delivered_at.isoformat(),
        }
        for m, first_name, last_name in db.execute(query)
    ]


@router.get("/{ticket_id}/messages")
def list_messages(ticket_id: int, db: DB, user: CurrentUser) -> list[dict]:
    check_access(db, ticket_id, user)
    return fetch_messages(db, ticket_id)


def messages_after(ticket_id: int, last_id: int) -> list[dict]:
    """
    Returns the messages of a ticket with an id bigger than last_id.
    Uses its own short database session.
    """
    with (
        SessionLocal() as db
    ):  # Opens a fresh session (5 minutes life span for the stream) every turn
        return fetch_messages(db, ticket_id, last_id)


@router.get("/{ticket_id}/messages/stream", response_class=EventSourceResponse)
async def stream_messages(
    ticket_id: int,
    db: DB,
    user: CurrentUser,
    last_event_id: Annotated[int, Header()] = 0,
) -> AsyncIterable[ServerSentEvent]:
    check_access(db, ticket_id, user)
    db.close()
    end_time = time.monotonic() + STREAM_LIFETIME

    while time.monotonic() < end_time:
        new_messages = await run_in_threadpool(messages_after, ticket_id, last_event_id)

        for msg in new_messages:
            last_event_id = msg["id"]
            yield ServerSentEvent(data=msg, id=str(msg["id"]))

        await asyncio.sleep(1)


@router.get("/{ticket_id}")
def get_ticket(ticket_id: int, db: DB, user: CurrentUser) -> dict:
    ticket = check_access(db, ticket_id, user)
    return {"status": ticket.status}

@router.patch("/{ticket_id}", status_code=204)
def change_status(ticket_id: int, body: StatusIn, user: CurrentUser, db: DB) -> None:
    ticket = check_access(db, ticket_id, user)
    if get_user_role(db, user.user_id, ticket.asso_id) not in EDIT_ROLES:
        raise HTTPException(403)
    if body.status not in TRANSITIONS.get(ticket.status, set()):
        raise HTTPException(409)

    ticket.status = body.status
    if ticket.status == "cloturee":
        ticket.end_at = None
    ticket.status = body.status
    if body.status == "cloturee":
        ticket.end_at = func.now()
    db.commit()

@router.delete("/{ticket_id}", status_code=204) # client side
def delete_ticket(ticket_id: int, user: CurrentUser, db: DB) -> None:
    ticket = db.get(Ongoing_Service, ticket_id)
    if ticket is None or ticket.client_id != user.user_id:
        raise HTTPException(404)
    if ticket.status != "demande":
        raise HTTPException(409)

    db.execute(delete(Message).where(Message.service_id == ticket.service_id))
    db.delete(ticket)
    db.commit()