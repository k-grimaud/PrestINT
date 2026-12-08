from typing import Annotated
from uuid import UUID

from pydantic import BaseModel, Field, StringConstraints, model_validator


class Step(BaseModel):
    id: int
    name: str = Field(min_length=1, max_length=100)
    duration_days: int = Field(ge=0, le=365)
    assignee_id: UUID | None = None


class Template(BaseModel):
    steps: list[Step] = Field(max_length=20)

    @model_validator(mode="after")
    def unique_ids(self):
        """
        Making sure a template is described by a succession of steps without duplicate IDs
        """
        ids = [step.id for step in self.steps]

        if len(ids) != len(set(ids)):
            raise ValueError("step ids must be unique")

        return self


class List_Detailed_Service(BaseModel):
    list_detailled_service_id: int
    asso_id: str
    asso_name: str
    name: str
    approximative_cost: int
    approximative_time: str
    description: str
    path: str
    has_requests: bool = False
    archived: bool = False


class NewRequest(BaseModel):
    comment: str = Field(min_length=1, max_length=512)


class ServiceIn(BaseModel):
    name: Annotated[
        str, StringConstraints(strip_whitespace=True, min_length=1, max_length=255)
    ]
    approximative_cost: Annotated[int, Field(ge=0)]
    approximative_time: Annotated[str, StringConstraints(max_length=50)]
    description: str
    path: Annotated[str, StringConstraints(max_length=512)] = ""


class ServiceCreate(ServiceIn):
    asso_id: str
