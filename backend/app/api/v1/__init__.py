"""API v1 router aggregating all sub-routers."""

from fastapi import APIRouter

from app.api.v1.auth import router as auth_router
from app.api.v1.game import router as game_router
from app.api.v1.questions import router as questions_router
from app.api.v1.users import router as users_router

router = APIRouter()

router.include_router(auth_router, prefix="/auth", tags=["auth"])
router.include_router(questions_router, prefix="/questions", tags=["questions"])
router.include_router(game_router, prefix="/games", tags=["games"])
router.include_router(users_router, prefix="/users", tags=["users"])
