# chat/routes.py
from typing import Annotated

from fastapi import APIRouter, Depends, HTTPException
from pydantic import BaseModel, StringConstraints
from sqlalchemy import select
from sqlalchemy.orm import Session

from authentification.session import get_current_user
from infra.database import get_db
from infra.models.identity import Ongoing_Service, Permission, Users
from infra.models.messaging import Message

import asyncio
import time
from collections.abc import AsyncIterable

from fastapi import Header
from fastapi.concurrency import run_in_threadpool
from fastapi.sse import EventSourceResponse, ServerSentEvent

from infra.database import SessionLocal

# 1 request per second per user
#cookie

router = APIRouter(prefix="/api/tickets", tags=["chat"])

DB = Annotated[Session, Depends(get_db)]
CurrentUser = Annotated[Users, Depends(get_current_user)]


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


@router.post("/{ticket_id}/messages", status_code=204)
def send_message(ticket_id: int, body: MessageIn, db: DB, user: CurrentUser) -> None:
    ticket = check_access(db, ticket_id, user)

    new_message = Message(
        service_id=ticket.service_id,
        sender_id=user.user_id,
        message=body.message,
    )
    db.add(new_message)  # prepare the new row
    db.commit()  # actually save it in the database


@router.get("/{ticket_id}/messages")
def list_messages(ticket_id: int, db: DB, user: CurrentUser) -> list[dict]:
    ticket = check_access(db, ticket_id, user)

    # All messages of this ticket, oldest first
    messages = db.scalars(
        select(Message)
        .where(Message.service_id == ticket.service_id)
        .order_by(Message.message_id)
    ).all()

    result = []
    for m in messages:
        result.append(
            {
                "id": m.message_id,
                "sender_id": str(m.sender_id),
                "message": m.message,
                "date": m.delivered_at.isoformat(),
            }
        )
    return result

    STREAM_LIFETIME = 300  # seconds


def get_messages_after(ticket_id: int, last_id: int) -> list[dict]:
    """
    Returns the messages of a ticket with an id bigger than last_id.
    Uses its own short database session (see the explanation below).
    """
    with SessionLocal() as db:
        messages = db.scalars(
            select(Message)
            .where(Message.service_id == ticket_id, Message.message_id > last_id)
            .order_by(Message.message_id)
        ).all()

        result = []
        for m in messages:
            result.append(
                {
                    "id": m.message_id,
                    "sender_id": str(m.sender_id),
                    "message": m.message,
                    "date": m.delivered_at.isoformat(),
                }
            )
        return result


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
        new_messages = await run_in_threadpool(
            get_messages_after, ticket_id, last_event_id
        )

        for msg in new_messages:
            last_event_id = msg["id"]
            yield ServerSentEvent(data=msg, id=str(msg["id"]))

        await asyncio.sleep(1)