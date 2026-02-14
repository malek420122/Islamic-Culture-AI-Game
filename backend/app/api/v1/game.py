"""Game session endpoints for creating, joining, and playing games."""

import json

from fastapi import APIRouter, Depends, HTTPException, WebSocket, WebSocketDisconnect, status
from sqlalchemy import select
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy.orm import selectinload

from app.api.v1.auth import get_current_user
from app.core.database import get_db
from app.models.game_session import GameParticipant, GameSession
from app.models.user import User
from app.schemas.game import GameSessionCreate, GameSessionResponse

router = APIRouter()

# In-memory WebSocket connections for game sessions
_active_connections: dict[str, list[WebSocket]] = {}


@router.post("/", response_model=GameSessionResponse, status_code=status.HTTP_201_CREATED)
async def create_game(
    game_in: GameSessionCreate,
    db: AsyncSession = Depends(get_db),
    current_user: User = Depends(get_current_user),
) -> GameSession:
    """Create a new game session.

    Args:
        game_in: Game session creation data.
        db: Async database session.
        current_user: The authenticated user creating the game.

    Returns:
        The created game session.
    """
    session = GameSession(
        mode=game_in.mode,
        settings=game_in.settings,
        created_by=current_user.id,
    )
    db.add(session)
    await db.flush()

    participant = GameParticipant(
        user_id=current_user.id,
        session_id=session.id,
    )
    db.add(participant)
    await db.flush()

    result = await db.execute(
        select(GameSession)
        .where(GameSession.id == session.id)
        .options(selectinload(GameSession.participants))
    )
    return result.scalar_one()


@router.get("/{game_id}", response_model=GameSessionResponse)
async def get_game(
    game_id: str,
    db: AsyncSession = Depends(get_db),
) -> GameSession:
    """Get game session details.

    Args:
        game_id: The UUID of the game session.
        db: Async database session.

    Returns:
        The game session with participant data.
    """
    result = await db.execute(
        select(GameSession)
        .where(GameSession.id == game_id)
        .options(selectinload(GameSession.participants))
    )
    session = result.scalar_one_or_none()
    if not session:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND, detail="Game session not found"
        )
    return session


@router.post("/{game_id}/join", response_model=GameSessionResponse)
async def join_game(
    game_id: str,
    db: AsyncSession = Depends(get_db),
    current_user: User = Depends(get_current_user),
) -> GameSession:
    """Join an existing game session.

    Args:
        game_id: The UUID of the game session to join.
        db: Async database session.
        current_user: The authenticated user joining the game.

    Returns:
        The updated game session.
    """
    result = await db.execute(
        select(GameSession)
        .where(GameSession.id == game_id)
        .options(selectinload(GameSession.participants))
    )
    session = result.scalar_one_or_none()
    if not session:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND, detail="Game session not found"
        )

    if session.status != "waiting":
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Game session is not accepting new players",
        )

    # Check if user already joined
    existing = [p for p in session.participants if p.user_id == current_user.id]
    if existing:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="You have already joined this game",
        )

    participant = GameParticipant(
        user_id=current_user.id,
        session_id=session.id,
    )
    db.add(participant)
    await db.flush()

    # Reload session with participants
    result = await db.execute(
        select(GameSession)
        .where(GameSession.id == game_id)
        .options(selectinload(GameSession.participants))
    )
    return result.scalar_one()


@router.websocket("/ws/game/{session_id}")
async def game_websocket(websocket: WebSocket, session_id: str) -> None:
    """WebSocket endpoint for real-time game communication.

    Args:
        websocket: The WebSocket connection.
        session_id: The game session ID.
    """
    await websocket.accept()

    if session_id not in _active_connections:
        _active_connections[session_id] = []
    _active_connections[session_id].append(websocket)

    try:
        while True:
            data = await websocket.receive_text()
            message = json.loads(data)

            # Broadcast message to all connected players in the session
            for connection in _active_connections.get(session_id, []):
                if connection != websocket:
                    await connection.send_text(json.dumps(message))
    except WebSocketDisconnect:
        connections = _active_connections.get(session_id, [])
        if websocket in connections:
            connections.remove(websocket)
        if not _active_connections.get(session_id):
            _active_connections.pop(session_id, None)
