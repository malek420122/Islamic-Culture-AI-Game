"""Scoring and leaderboard API endpoints."""

from typing import Dict, List, Optional
from fastapi import APIRouter, Depends, HTTPException, status
from pydantic import BaseModel

from app.services.scoring_system import scoring_system
from app.services.firebase_auth import firebase_auth

router = APIRouter()


class ScoreUpdateRequest(BaseModel):
    """Request model for updating user score."""
    score_result: Dict
    session_data: Dict


@router.get("/leaderboard")
async def get_leaderboard(
    limit: int = 50,
    category: Optional[str] = None,
    time_period: str = "all_time"
) -> Dict:
    """Get global leaderboard."""
    
    try:
        if limit < 1 or limit > 100:
            raise HTTPException(
                status_code=status.HTTP_400_BAD_REQUEST,
                detail="Limit must be between 1 and 100"
            )
        
        if time_period not in ["all_time", "weekly", "monthly"]:
            raise HTTPException(
                status_code=status.HTTP_400_BAD_REQUEST,
                detail="Invalid time period"
            )
        
        leaderboard = await scoring_system.get_leaderboard(
            limit=limit,
            category=category,
            time_period=time_period
        )
        
        return {
            "success": True,
            "leaderboard": leaderboard,
            "total_players": len(leaderboard)
        }
    
    except Exception as e:
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail=f"Failed to get leaderboard: {str(e)}"
        )


@router.get("/rank/{user_id}")
async def get_user_rank(
    user_id: str,
    current_user_id: str = Depends(firebase_auth.verify_token)
) -> Dict:
    """Get user's rank and statistics."""
    
    try:
        # Users can only see their own rank unless they're admin
        if user_id != current_user_id:
            raise HTTPException(
                status_code=status.HTTP_403_FORBIDDEN,
                detail="Access denied"
            )
        
        rank_info = await scoring_system.get_user_rank(user_id)
        
        return rank_info
    
    except Exception as e:
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail=f"Failed to get user rank: {str(e)}"
        )


@router.get("/level/{xp_points}")
async def get_level_info(xp_points: int) -> Dict:
    """Get level information for given XP."""
    
    try:
        if xp_points < 0:
            raise HTTPException(
                status_code=status.HTTP_400_BAD_REQUEST,
                detail="XP points cannot be negative"
            )
        
        level_info = scoring_system.get_level_info(xp_points)
        
        return {
            "success": True,
            "level_info": level_info
        }
    
    except Exception as e:
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail=f"Failed to get level info: {str(e)}"
        )


@router.post("/update")
async def update_score(
    request: ScoreUpdateRequest,
    user_id: str = Depends(firebase_auth.verify_token)
) -> Dict:
    """Update user score after a game."""
    
    try:
        result = await scoring_system.update_user_score(
            user_id=user_id,
            score_result=request.score_result,
            session_data=request.session_data
        )
        
        return result
    
    except Exception as e:
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail=f"Failed to update score: {str(e)}"
        )


@router.get("/achievements/{user_id}")
async def get_user_achievements(
    user_id: str,
    current_user_id: str = Depends(firebase_auth.verify_token)
) -> Dict:
    """Get user's achievements."""
    
    try:
        # Users can only see their own achievements
        if user_id != current_user_id:
            raise HTTPException(
                status_code=status.HTTP_403_FORBIDDEN,
                detail="Access denied"
            )
        
        achievements = await scoring_system.get_user_achievements(user_id)
        
        return {
            "success": True,
            "achievements": achievements,
            "total_achievements": len(achievements)
        }
    
    except Exception as e:
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail=f"Failed to get achievements: {str(e)}"
        )


@router.get("/achievements/list")
async def get_all_achievements() -> Dict:
    """Get list of all available achievements."""
    
    try:
        achievements = []
        for achievement_id, achievement in scoring_system.achievements.items():
            achievements.append({
                "id": achievement.id,
                "name": achievement.name,
                "description": achievement.description,
                "icon": achievement.icon,
                "xp_reward": achievement.xp_reward,
                "condition": achievement.condition
            })
        
        return {
            "success": True,
            "achievements": achievements,
            "total_achievements": len(achievements)
        }
    
    except Exception as e:
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail=f"Failed to get achievements: {str(e)}"
        )


@router.get("/calculate")
async def calculate_score(
    base_points: int,
    time_taken: float,
    streak: int,
    difficulty: str,
    is_correct: bool
) -> Dict:
    """Calculate score for a single answer."""
    
    try:
        if base_points < 0:
            raise HTTPException(
                status_code=status.HTTP_400_BAD_REQUEST,
                detail="Base points cannot be negative"
            )
        
        if time_taken < 0:
            raise HTTPException(
                status_code=status.HTTP_400_BAD_REQUEST,
                detail="Time taken cannot be negative"
            )
        
        if streak < 0:
            raise HTTPException(
                status_code=status.HTTP_400_BAD_REQUEST,
                detail="Streak cannot be negative"
            )
        
        if difficulty not in ["easy", "medium", "hard", "expert"]:
            raise HTTPException(
                status_code=status.HTTP_400_BAD_REQUEST,
                detail="Invalid difficulty"
            )
        
        score_result = scoring_system.calculate_score(
            base_points=base_points,
            time_taken=time_taken,
            streak=streak,
            difficulty=difficulty,
            is_correct=is_correct
        )
        
        return {
            "success": True,
            "score_result": score_result
        }
    
    except Exception as e:
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail=f"Failed to calculate score: {str(e)}"
        )
