"""User-related endpoints (leaderboard, social features)."""

from fastapi import APIRouter, Depends
from sqlalchemy import select, desc
from sqlalchemy.ext.asyncio import AsyncSession
from typing import List

from app.core.database import get_db
from app.models.user import User
from app.schemas.user import UserResponse

router = APIRouter()

@router.get("/leaderboard", response_model=List[UserResponse])
async def get_leaderboard(
    db: AsyncSession = Depends(get_db),
    limit: int = 50
) -> List[User]:
    """Get the top users by XP points.
    
    Args:
        db: Async database session.
        limit: Maximum number of users to return.
        
    Returns:
        List of users sorted by XP points descending.
    """
    result = await db.execute(
        select(User)
        .order_by(desc(User.xp_points))
        .limit(limit)
    )
    return result.scalars().all()
