"""
Infrastructure response schemas.
"""

from pydantic import BaseModel
from datetime import datetime
from typing import Optional


class InfrastructureResponse(BaseModel):
    area_id: int
    area_name: str
    hospital_count: int
    school_count: int
    bus_stop_count: int
    metro_count: int
    supermarket_count: int
    restaurant_count: int
    last_updated: Optional[datetime] = None

    model_config = {"from_attributes": True}
