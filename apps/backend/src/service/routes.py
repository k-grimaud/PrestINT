from datetime import timedelta
from typing import Annotated

from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy import select
from sqlalchemy.orm import Session

from authentification.session import get_current_user
from infra.database import get_db
from infra.models.identity import Association, List_Service, Ongoing_Service, Users
from infra.rate_limit import hit_rate_limit
from service.services import EDIT_ROLES, READ_ROLES, get_user_role
from service.template import (
    List_Detailed_Service,
    NewRequest,
    ServiceCreate,
    ServiceIn,
    Template,
)

DB = Annotated[Session, Depends(get_db)]
CurrentUser = Annotated[Users, Depends(get_current_user)]


def service_reader(list_service_id: int, user: CurrentUser, db: DB) -> List_Service:
    service = db.get(List_Service, list_service_id)

    if service is None:
        raise HTTPException(404)
    if get_user_role(db, user.user_id, service.asso_id) not in READ_ROLES:
        raise HTTPException(403)

    return service


def service_editor(list_service_id: int, user: CurrentUser, db: DB) -> List_Service:
    service = db.get(List_Service, list_service_id)

    if service is None:
        raise HTTPException(404)
    if get_user_role(db, user.user_id, service.asso_id) not in EDIT_ROLES:
        raise HTTPException(403)

    return service


ServiceReader = Annotated[List_Service, Depends(service_reader)]
ServiceEditor = Annotated[List_Service, Depends(service_editor)]
router = APIRouter(prefix="/api/service", tags=["service"])


@router.get("", response_model=list[List_Detailed_Service])
def get_services(db: DB, asso_id: str | None = None, show_archived: bool = False):
    request = select(List_Service, Association.name.label("asso_name")).join(
        Association, List_Service.asso_id == Association.asso_id
    )
    if not show_archived:
        request = request.where(List_Service.archived.is_(False))

    if asso_id:
        request = request.where(List_Service.asso_id == asso_id)

    used = set(
        db.scalars(select(Ongoing_Service.type_service_id).distinct()).all()
    )  # is there requests for this service

    return [
        List_Detailed_Service(
            list_detailled_service_id=s.list_service_id,
            asso_id=s.asso_id,
            asso_name=asso_name,
            name=s.name,
            approximative_cost=s.approximative_cost,
            approximative_time=s.approximative_time,
            description=s.description,
            path=s.path,
            has_requests=s.list_service_id in used,
            archived=s.archived,
        )
        for s, asso_name in db.execute(request).all()
    ]


@router.get("/{list_service_id}/template")
def get_template(service: ServiceReader) -> list[dict]:
    return service.template


@router.put("/{list_service_id}/template")
def put_template(service: ServiceEditor, body: Template, db: DB) -> None:
    service.template = [step.model_dump(mode="json") for step in body.steps]
    db.commit()


@router.post("/{list_service_id}/request", status_code=201)
def request_service(list_service_id: int, body: NewRequest, user: CurrentUser, db: DB):
    service = db.get(List_Service, list_service_id)
    if service is None or service.archived:
        raise HTTPException(404)

    if hit_rate_limit(db, f"request:user:{user.user_id}", 5, timedelta(hours=1)):
        raise HTTPException(429)

    new_request = Ongoing_Service(
        asso_id=service.asso_id,
        client_id=user.user_id,
        type_service_id=service.list_service_id,
        status="demande",
        context=body.comment,
    )
    db.add(new_request)
    db.commit()
    return {"id": new_request.service_id}


@router.post("", status_code=201)
def create_service(body: ServiceCreate, user: CurrentUser, db: DB) -> dict:
    if get_user_role(db, user.user_id, body.asso_id) not in EDIT_ROLES:
        raise HTTPException(403)

    service = List_Service(**body.model_dump())
    db.add(service)
    db.commit()
    return {"list_service_id": service.list_service_id}


@router.get("/{list_service_id}/ongoing")
def get_ongoing(service: ServiceReader, db: DB) -> list[dict]:
    query = (
        select(Ongoing_Service)
        .where(Ongoing_Service.type_service_id == service.list_service_id)
        .order_by(Ongoing_Service.created_at.desc())
    )

    return [
        {
            "service_id": o.service_id,
            "client_id": o.client_id,
            "status": o.status,
            "context": o.context,
            "created_at": o.created_at,
        }
        for o in db.scalars(query)
    ]


@router.delete("/{list_service_id}", status_code=204)
def delete_service(service: ServiceEditor, db: DB) -> None:
    request = db.scalars(
        select(Ongoing_Service).where(
            Ongoing_Service.type_service_id == service.list_service_id
        )
    ).first()
    if request is not None:
        raise HTTPException(409)

    db.delete(service)
    db.commit()


@router.post("/{list_service_id}/archive", status_code=204)
def archive_service(service: ServiceEditor, db: DB) -> None:
    service.archived = True
    db.commit()


@router.post("/{list_service_id}/unarchive", status_code=204)
def unarchive_service(service: ServiceEditor, db: DB) -> None:
    service.archived = False
    db.commit()


@router.put("/{list_service_id}", status_code=204)
def edit_service(service: ServiceEditor, body: ServiceIn, db: DB) -> None:
    service.name = body.name
    service.approximative_cost = body.approximative_cost
    service.approximative_time = body.approximative_time
    service.description = body.description
    service.path = body.path
    db.commit()
