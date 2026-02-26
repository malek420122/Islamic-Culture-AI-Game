"""Leaderboard endpoints for retrieving top players."""

from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy import select
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy.orm import selectinload

from app.api.v1.auth import get_current_user
from app.core.database import get_db
from app.models.user import User
from app.schemas.user import UserResponse

router = APIRouter()


@router.get("/", response_model=list[UserResponse])
async def get_leaderboard(
    limit: int = 20,
    skip: int = 0,
    db: AsyncSession = Depends(get_db),
) -> list[UserResponse]:
    """Get the global leaderboard with top players sorted by XP.
    
    Args:
        limit: Maximum number of players to return.
        skip: Number of players to skip for pagination.
        db: Async database session.
    
    Returns:
        List of top players sorted by XP points.
    """
    query = select(User).order_by(User.xp_points.desc()).offset(skip).limit(limit)
    result = await db.execute(query)
    users = result.scalars().all()
    
    return [UserResponse.model_validate(user) for user in users]