"""Pydantic schemas for question-related requests and responses."""

from datetime import datetime

from pydantic import BaseModel, ConfigDict


class QuestionCreate(BaseModel):
    """Schema for creating a new question."""

    category: str
    difficulty: str
    question_type: str
    question_text_ar: str | None = None
    question_text_fr: str | None = None
    question_text_en: str | None = None
    options: list[dict] | None = None
    correct_answer: str
    explanation_ar: str | None = None
    explanation_fr: str | None = None
    explanation_en: str | None = None
    source_reference: str | None = None


class QuestionResponse(BaseModel):
    """Schema for question data in API responses."""

    model_config = ConfigDict(from_attributes=True)

    id: str
    category: str
    difficulty: str
    question_type: str
    question_text_ar: str | None = None
    question_text_fr: str | None = None
    question_text_en: str | None = None
    options: list[dict] | None = None
    correct_answer: str
    explanation_ar: str | None = None
    explanation_fr: str | None = None
    explanation_en: str | None = None
    source_reference: str | None = None
    is_ai_generated: bool
    is_validated: bool
    created_at: datetime


class QuestionGenerateRequest(BaseModel):
    """Schema for requesting AI-generated questions."""

    category: str
    difficulty: str
    language: str
    count: int = 5


class AnswerSubmit(BaseModel):
    """Schema for submitting an answer to a question."""

    question_id: str
    answer: str
    time_taken_seconds: float


class AnswerResult(BaseModel):
    """Schema for the scored result of a submitted answer."""

    correct: bool
    correct_answer: str
    explanation: str | None = None
    points_earned: int
    bonus_speed: int
    streak_multiplier: float
    difficulty_multiplier: float
