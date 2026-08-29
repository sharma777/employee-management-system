from typing import Any

from pydantic import BaseModel, Field


class EmployeeCreate(BaseModel):
    name: str
    email: str
    department: str
    salary: float
    custom_fields: dict[int, Any] = Field(default_factory=dict)


class EmployeeUpdate(BaseModel):
    name: str
    email: str
    department: str
    salary: float