"""
UserProfile model – stores lifestyle preferences for scoring.
"""

from sqlalchemy import Column, Integer, String, Boolean, DateTime, ForeignKey
from sqlalchemy.orm import relationship
from datetime import datetime, timezone
from app.database import Base


class UserProfile(Base):
    __tablename__ = "user_profiles"

    id = Column(Integer, primary_key=True, index=True)
    user_id = Column(Integer, ForeignKey("users.id"), unique=True, nullable=False)
    marital_status = Column(String(20), nullable=False, default="single")  # single / married
    has_parents = Column(Boolean, default=False)
    employment_status = Column(String(20), nullable=False, default="working")  # student / working / unemployed
    created_at = Column(DateTime, default=lambda: datetime.now(timezone.utc))

    user = relationship("User", back_populates="profile")
