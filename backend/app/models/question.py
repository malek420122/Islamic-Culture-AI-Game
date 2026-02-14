"""Question model for quiz content storage."""

import uuid
from datetime import datetime, timezone

from sqlalchemy import Boolean, DateTime, JSON, String, Text
from sqlalchemy.orm import Mapped, mapped_column

from app.core.database import Base


class Question(Base):
    """Question model storing quiz questions in multiple languages."""

    __tablename__ = "questions"

    id: Mapped[str] = mapped_column(
        String(36), primary_key=True, default=lambda: str(uuid.uuid4())
    )
    category: Mapped[str] = mapped_column(
        String(50), nullable=False, comment="history, prophets, heritage, sciences, geography"
    )
    difficulty: Mapped[str] = mapped_column(
        String(20), nullable=False, comment="easy, medium, hard, expert"
    )
    question_type: Mapped[str] = mapped_column(
        String(20), nullable=False, comment="mcq, true_false, completion, association"
    )
    question_text_ar: Mapped[str | None] = mapped_column(Text, nullable=True)
    question_text_fr: Mapped[str | None] = mapped_column(Text, nullable=True)
    question_text_en: Mapped[str | None] = mapped_column(Text, nullable=True)
    options: Mapped[list | None] = mapped_column(
        JSON, nullable=True, comment="List of option dicts with text in ar, fr, en"
    )
    correct_answer: Mapped[str] = mapped_column(String(255), nullable=False)
    explanation_ar: Mapped[str | None] = mapped_column(Text, nullable=True)
    explanation_fr: Mapped[str | None] = mapped_column(Text, nullable=True)
    explanation_en: Mapped[str | None] = mapped_column(Text, nullable=True)
    source_reference: Mapped[str | None] = mapped_column(String(500), nullable=True)
    is_ai_generated: Mapped[bool] = mapped_column(Boolean, default=False)
    is_validated: Mapped[bool] = mapped_column(Boolean, default=False)
    created_at: Mapped[datetime] = mapped_column(
        DateTime(timezone=True), default=lambda: datetime.now(timezone.utc)
    )
