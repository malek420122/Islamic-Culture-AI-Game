"""Initialize database tables."""

import asyncio
from app.core.database import engine, Base
from app.models.user import User
from app.models.question import Question
from app.models.game_session import GameSession


async def init_db():
    """Create all database tables."""
    async with engine.begin() as conn:
        await conn.run_sync(Base.metadata.create_all)
    print("✅ Database tables created successfully!")


if __name__ == "__main__":
    asyncio.run(init_db())
