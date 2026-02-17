"""
Profile request/response schemas.
"""

from pydantic import BaseModel
from typing import Optional
from datetime import datetime


class ProfileCreate(BaseModel):
    marital_status: str = "single"       # single / married
    has_parents: bool = False
    employment_status: str = "working"   # student / working / unemployed


class ProfileUpdate(BaseModel):
    marital_status: Optional[str] = None
    has_parents: Optional[bool] = None
    employment_status: Optional[str] = None


class ProfileResponse(BaseModel):
    id: int
    user_id: int
    marital_status: str
    has_parents: bool
    employment_status: str
    created_at: datetime

    model_config = {"from_attributes": True}
