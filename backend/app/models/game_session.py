"""Game session and participant models for multiplayer game management."""

import uuid
from datetime import datetime, timezone

from sqlalchemy import DateTime, ForeignKey, Integer, JSON, String
from sqlalchemy.orm import Mapped, mapped_column, relationship

from app.core.database import Base


class GameSession(Base):
    """Model representing a game session (solo, duel, cooperative, tournament)."""

    __tablename__ = "game_sessions"

    id: Mapped[str] = mapped_column(
        String(36), primary_key=True, default=lambda: str(uuid.uuid4())
    )
    mode: Mapped[str] = mapped_column(
        String(20), nullable=False, comment="solo, duel, cooperative, tournament"
    )
    status: Mapped[str] = mapped_column(
        String(20), nullable=False, default="waiting",
        comment="waiting, active, completed, cancelled",
    )
    created_by: Mapped[str] = mapped_column(
        String(36), ForeignKey("users.id"), nullable=False
    )
    settings: Mapped[dict | None] = mapped_column(
        JSON, nullable=True,
        comment="difficulty, category, num_questions, time_per_question",
    )
    created_at: Mapped[datetime] = mapped_column(
        DateTime(timezone=True), default=lambda: datetime.now(timezone.utc)
    )
    started_at: Mapped[datetime | None] = mapped_column(
        DateTime(timezone=True), nullable=True
    )
    ended_at: Mapped[datetime | None] = mapped_column(
        DateTime(timezone=True), nullable=True
    )

    participants: Mapped[list["GameParticipant"]] = relationship(
        back_populates="session", cascade="all, delete-orphan"
    )


class GameParticipant(Base):
    """Model representing a player's participation in a game session."""

    __tablename__ = "game_participants"

    id: Mapped[str] = mapped_column(
        String(36), primary_key=True, default=lambda: str(uuid.uuid4())
    )
    user_id: Mapped[str] = mapped_column(
        String(36), ForeignKey("users.id"), nullable=False
    )
    session_id: Mapped[str] = mapped_column(
        String(36), ForeignKey("game_sessions.id"), nullable=False
    )
    score: Mapped[int] = mapped_column(Integer, default=0)
    correct_answers: Mapped[int] = mapped_column(Integer, default=0)
    total_answers: Mapped[int] = mapped_column(Integer, default=0)
    streak: Mapped[int] = mapped_column(Integer, default=0)

    session: Mapped["GameSession"] = relationship(back_populates="participants")
