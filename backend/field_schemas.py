from pydantic import BaseModel
from typing import Optional


class EmployeeFieldCreate(BaseModel):
    field_name: str
    field_type: str
    required: bool = False
    show_in_list: bool = True


class EmployeeFieldUpdate(BaseModel):
    field_name: Optional[str] = None
    field_type: Optional[str] = None
    required: Optional[bool] = None
    show_in_list: Optional[bool] = None
    active: Optional[bool] = None