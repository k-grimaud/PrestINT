from typing import Annotated

from fastapi import APIRouter, Depends, HTTPException
from pydantic import BaseModel
from sqlalchemy import select
from sqlalchemy.orm import Session

from authentification.session import get_current_user
from infra.database import get_db
from infra.models.identity import Association, List_Service, Users
from service.services import EDIT_ROLES, READ_ROLES, get_user_role
from service.template import Template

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


class List_Detailed_Service(BaseModel):
    list_detailled_service_id: int
    asso_id: str
    asso_name: str
    name: str
    approximative_cost: int
    approximative_time: str
    description: str
    path: str


@router.get("", response_model=list[List_Detailed_Service])
def get_services(db: Annotated[Session, Depends(get_db)]):
    request = select(List_Service, Association.name.label("asso_name")).join(
        Association, List_Service.asso_id == Association.asso_id
    )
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
