from typing import Annotated

from fastapi import APIRouter, Depends
from pydantic import BaseModel, ConfigDict
from sqlalchemy import select
from sqlalchemy.orm import Session

from infra.database import get_db
from infra.models.identity import List_Service, Association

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
