"""
Infrastructure router – fetch infrastructure data for an area.
"""

import logging
from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session

from app.database import get_db
from app.models.area import Area
from app.schemas.infrastructure import InfrastructureResponse
from app.services.overpass_service import get_infrastructure_for_area

logger = logging.getLogger(__name__)
router = APIRouter(prefix="/areas", tags=["Infrastructure"])


@router.get("/{area_id}/infrastructure", response_model=InfrastructureResponse)
async def get_area_infrastructure(area_id: int, db: Session = Depends(get_db)):
    """
    Get infrastructure data for a specific area.
    Uses caching – fetches from Overpass API if cache is stale or missing.
    """
    area = db.query(Area).filter(Area.id == area_id).first()
    if not area:
        raise HTTPException(status_code=404, detail="Area not found")

    infra = await get_infrastructure_for_area(area, db)

    return InfrastructureResponse(
        area_id=area.id,
        area_name=area.name,
        hospital_count=infra.hospital_count,
        school_count=infra.school_count,
        bus_stop_count=infra.bus_stop_count,
        metro_count=infra.metro_count,
        supermarket_count=infra.supermarket_count,
        restaurant_count=infra.restaurant_count,
        last_updated=infra.last_updated,
    )
