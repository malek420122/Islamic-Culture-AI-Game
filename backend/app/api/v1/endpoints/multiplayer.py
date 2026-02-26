"""Multiplayer game API endpoints."""

from typing import Dict, List, Optional
from fastapi import APIRouter, Depends, HTTPException, status
from pydantic import BaseModel
import asyncio

from app.services.multiplayer_manager import multiplayer_manager, GameMode
from app.services.firebase_auth import firebase_auth
router = APIRouter()


class CreateSessionRequest(BaseModel):
    """Request model for creating a game session."""
    game_mode: str
    category: str
    difficulty: str
    max_players: int = 2
    is_private: bool = False


class JoinSessionRequest(BaseModel):
    """Request model for joining a game session."""
    session_id: str
    username: str


class AnswerRequest(BaseModel):
    """Request model for submitting an answer."""
    session_id: str
    question_index: int
    answer: str
    time_taken: float


class ReadyRequest(BaseModel):
    """Request model for setting ready status."""
    session_id: str
    ready: bool


@router.post("/sessions/create")
async def create_session(
    request: CreateSessionRequest,
    user_id: str = Depends(firebase_auth.verify_token)
) -> Dict:
    """Create a new game session."""
    
    try:
        # Validate game mode
        try:
            game_mode = GameMode(request.game_mode)
        except ValueError:
            raise HTTPException(
                status_code=status.HTTP_400_BAD_REQUEST,
                detail="Invalid game mode"
            )
        
        session_id = await multiplayer_manager.create_session(
            host_id=user_id,
            game_mode=game_mode,
            category=request.category,
            difficulty=request.difficulty,
            max_players=request.max_players,
            is_private=request.is_private
        )
        
        session_info = await multiplayer_manager.get_session_info(session_id)
        
        return {
            "success": True,
            "session_id": session_id,
            "session": session_info
        }
    
    except Exception as e:
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail=f"Failed to create session: {str(e)}"
        )


@router.post("/sessions/join")
async def join_session(
    request: JoinSessionRequest,
    user_id: str = Depends(firebase_auth.verify_token)
) -> Dict:
    """Join an existing game session."""
    
    try:
        success = await multiplayer_manager.join_session(
            session_id=request.session_id,
            player_id=user_id,
            username=request.username
        )
        
        if not success:
            raise HTTPException(
                status_code=status.HTTP_400_BAD_REQUEST,
                detail="Failed to join session"
            )
        
        session_info = await multiplayer_manager.get_session_info(request.session_id)
        
        return {
            "success": True,
            "session": session_info
        }
    
    except Exception as e:
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail=f"Failed to join session: {str(e)}"
        )


@router.post("/sessions/leave")
async def leave_session(
    user_id: str = Depends(firebase_auth.verify_token)
) -> Dict:
    """Leave current game session."""
    
    try:
        success = await multiplayer_manager.leave_session(user_id)
        
        return {
            "success": success
        }
    
    except Exception as e:
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail=f"Failed to leave session: {str(e)}"
        )


@router.get("/sessions/current")
async def get_current_session(
    user_id: str = Depends(firebase_auth.verify_token)
) -> Dict:
    """Get user's current session."""
    
    try:
        session = await multiplayer_manager.get_player_session(user_id)
        
        if not session:
            return {
                "success": True,
                "session": None
            }
        
        return {
            "success": True,
            "session": session
        }
    
    except Exception as e:
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail=f"Failed to get current session: {str(e)}"
        )


@router.get("/sessions/available")
async def get_available_sessions(
    category: Optional[str] = None
) -> Dict:
    """Get list of available public sessions."""
    
    try:
        sessions = await multiplayer_manager.get_available_sessions(category)
        
        return {
            "success": True,
            "sessions": sessions
        }
    
    except Exception as e:
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail=f"Failed to get available sessions: {str(e)}"
        )


@router.post("/sessions/{session_id}/ready")
async def set_ready_status(
    session_id: str,
    request: ReadyRequest,
    user_id: str = Depends(firebase_auth.verify_token)
) -> Dict:
    """Set player ready status."""
    
    try:
        success = await multiplayer_manager.set_player_ready(
            player_id=user_id,
            ready=request.ready
        )
        
        if not success:
            raise HTTPException(
                status_code=status.HTTP_400_BAD_REQUEST,
                detail="Failed to set ready status"
            )
        
        session_info = await multiplayer_manager.get_session_info(session_id)
        
        return {
            "success": True,
            "session": session_info
        }
    
    except Exception as e:
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail=f"Failed to set ready status: {str(e)}"
        )


@router.post("/sessions/{session_id}/start")
async def start_session(
    session_id: str,
    user_id: str = Depends(firebase_auth.verify_token)
) -> Dict:
    """Start a game session."""
    
    try:
        session = await multiplayer_manager.get_session_info(session_id)
        
        if not session:
            raise HTTPException(
                status_code=status.HTTP_404_NOT_FOUND,
                detail="Session not found"
            )
        
        if session["host_id"] != user_id:
            raise HTTPException(
                status_code=status.HTTP_403_FORBIDDEN,
                detail="Only host can start the session"
            )
        
        success = await multiplayer_manager.start_session(session_id)
        
        if not success:
            raise HTTPException(
                status_code=status.HTTP_400_BAD_REQUEST,
                detail="Failed to start session"
            )
        
        session_info = await multiplayer_manager.get_session_info(session_id)
        
        return {
            "success": True,
            "session": session_info
        }
    
    except Exception as e:
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail=f"Failed to start session: {str(e)}"
        )


@router.post("/sessions/answer")
async def submit_answer(
    request: AnswerRequest,
    user_id: str = Depends(firebase_auth.verify_token)
) -> Dict:
    """Submit an answer to a question."""
    
    try:
        result = await multiplayer_manager.submit_answer(
            player_id=user_id,
            question_index=request.question_index,
            answer=request.answer,
            time_taken=request.time_taken
        )
        
        return result
    
    except Exception as e:
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail=f"Failed to submit answer: {str(e)}"
        )


@router.post("/sessions/{session_id}/next-question")
async def next_question(
    session_id: str,
    user_id: str = Depends(firebase_auth.verify_token)
) -> Dict:
    """Move to the next question."""
    
    try:
        session = await multiplayer_manager.get_session_info(session_id)
        
        if not session:
            raise HTTPException(
                status_code=status.HTTP_404_NOT_FOUND,
                detail="Session not found"
            )
        
        if session["host_id"] != user_id:
            raise HTTPException(
                status_code=status.HTTP_403_FORBIDDEN,
                detail="Only host can advance questions"
            )
        
        result = await multiplayer_manager.next_question(session_id)
        
        return result
    
    except Exception as e:
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail=f"Failed to get next question: {str(e)}"
        )


@router.get("/sessions/{session_id}")
async def get_session_info(
    session_id: str,
    user_id: str = Depends(firebase_auth.verify_token)
) -> Dict:
    """Get session information."""
    
    try:
        session = await multiplayer_manager.get_session_info(session_id)
        
        if not session:
            raise HTTPException(
                status_code=status.HTTP_404_NOT_FOUND,
                detail="Session not found"
            )
        
        # Check if user is in the session
        if user_id not in session["participants"] and session["host_id"] != user_id:
            raise HTTPException(
                status_code=status.HTTP_403_FORBIDDEN,
                detail="Access denied"
            )
        
        return {
            "success": True,
            "session": session
        }
    
    except Exception as e:
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail=f"Failed to get session info: {str(e)}"
        )
