"""FastAPI application entry point for the Islamic Culture AI Game."""

import logging
import socketio
from contextlib import asynccontextmanager
from fastapi import FastAPI, Request
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import JSONResponse
from slowapi import Limiter
from slowapi.util import get_remote_address
from slowapi.errors import RateLimitExceeded

from app.api.v1 import router as api_v1_router
from app.core.config import settings
from app.core.database import init_db
# Import all models so they are registered with Base.metadata
from app.models import user as _user_model  # noqa: F401
from app.models import question as _question_model  # noqa: F401
from app.models import game_session as _game_session_model  # noqa: F401

logging.basicConfig(
    level=logging.INFO,
    format="%(asctime)s - %(name)s - %(levelname)s - %(message)s",
)
logger = logging.getLogger(__name__)

limiter = Limiter(key_func=get_remote_address)

sio = socketio.AsyncServer(async_mode="asgi", cors_allowed_origins="*")


@limiter.limit("100/minute")
async def rate_limit_exceeded_handler(request: Request, exc: RateLimitExceeded):
    """Handle rate limit exceeded errors."""
    return JSONResponse(
        status_code=429,
        content={"detail": "Too many requests. Please try again later."},
    )


@asynccontextmanager
async def lifespan(app: FastAPI):
    """Application lifespan handler for startup and shutdown."""
    logger.info("Starting up Islamic Culture AI Game API...")
    await init_db()
    logger.info("Database initialized successfully")
    yield
    logger.info("Shutting down Islamic Culture AI Game API...")


app = FastAPI(
    title="Islamic Culture AI Game API",
    description="Backend API for the Islamic Culture educational game with AI-powered questions.",
    version="1.0.0",
    lifespan=lifespan,
)

app.state.limiter = limiter
app.add_exception_handler(RateLimitExceeded, rate_limit_exceeded_handler)

# CORS middleware - configure for production
app.add_middleware(
    CORSMiddleware,
    allow_origins=settings.CORS_ORIGINS,
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Include API v1 routes
app.include_router(api_v1_router, prefix=settings.API_V1_PREFIX)

# Mount Socket.IO ASGI app
sio_asgi_app = socketio.ASGIApp(sio, other_asgi_app=app)


@app.get("/health")
async def health_check() -> dict:
    """Health check endpoint.

    Returns:
        Status and project name.
    """
    return {"status": "healthy", "project": settings.PROJECT_NAME}


@sio.event
async def connect(sid: str, environ: dict) -> None:
    """Handle Socket.IO client connection."""
    print(f"Client connected: {sid}")


@sio.event
async def disconnect(sid: str) -> None:
    """Handle Socket.IO client disconnection."""
    print(f"Client disconnected: {sid}")


@sio.event
async def join_game(sid: str, data: dict) -> None:
    """Handle a player joining a game room via Socket.IO."""
    room = data.get("session_id", "")
    sio.enter_room(sid, room)
    await sio.emit("player_joined", {"sid": sid}, room=room, skip_sid=sid)


@sio.event
async def game_action(sid: str, data: dict) -> None:
    """Handle a game action (answer submission, etc.) via Socket.IO."""
    room = data.get("session_id", "")
    await sio.emit("game_update", data, room=room, skip_sid=sid)
