"""
Scoring router – compute and return lifestyle scores for areas.
"""

import logging
from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session

from app.database import get_db
from app.models.area import Area
from app.models.user import User
from app.models.profile import UserProfile
from app.schemas.scoring import ScoreResponse
from app.services.overpass_service import get_infrastructure_for_area
from app.services.scoring_engine import compute_final_score
from app.utils.security import get_optional_user

logger = logging.getLogger(__name__)
router = APIRouter(prefix="/areas", tags=["Scoring"])


@router.get("/{area_id}/score", response_model=ScoreResponse)
async def get_area_score(
    area_id: int,
    db: Session = Depends(get_db),
    current_user: User | None = Depends(get_optional_user),
):
    """
    Compute the lifestyle score for an area.

    If the user is authenticated and has a profile, weights are personalized.
    Otherwise, default weights are used.

    Response includes:
    - final_score (0-100)
    - category_scores breakdown
    - weights_used
    - raw infrastructure counts
    - profile_context (how profile influenced weights)
    """
    area = db.query(Area).filter(Area.id == area_id).first()
    if not area:
        raise HTTPException(status_code=404, detail="Area not found")

    # Fetch infrastructure data (with caching)
    infra = await get_infrastructure_for_area(area, db)

    # Get user profile if authenticated
    profile = None
    if current_user:
        profile = db.query(UserProfile).filter(UserProfile.user_id == current_user.id).first()

    # Compute scores
    result = compute_final_score(infra, profile)

    return ScoreResponse(
        area_id=area.id,
        area_name=area.name,
        final_score=result["final_score"],
        category_scores=result["category_scores"],
        weights_used=result["weights_used"],
        infrastructure=result["infrastructure"],
        profile_context=result["profile_context"],
    )
