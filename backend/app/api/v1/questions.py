"""Question endpoints for listing, creating, generating, and answering questions."""

from fastapi import APIRouter, Depends, HTTPException, Query, status
from sqlalchemy import select
from sqlalchemy.ext.asyncio import AsyncSession

from app.api.v1.auth import get_current_user
from app.core.database import get_db
from app.models.question import Question
from app.models.user import User
from app.schemas.question import (
    AnswerResult,
    AnswerSubmit,
    QuestionCreate,
    QuestionGenerateRequest,
    QuestionResponse,
)
from app.services.ai_generator import AIQuestionGenerator
from app.services.scoring import ScoringService

router = APIRouter()


@router.get("/", response_model=list[QuestionResponse])
async def list_questions(
    category: str | None = Query(None, description="Filter by category"),
    difficulty: str | None = Query(None, description="Filter by difficulty"),
    language: str | None = Query(None, description="Filter by language availability"),
    skip: int = Query(0, ge=0),
    limit: int = Query(20, ge=1, le=100),
    db: AsyncSession = Depends(get_db),
) -> list[Question]:
    """List questions with optional filters.

    Args:
        category: Optional category filter.
        difficulty: Optional difficulty filter.
        language: Optional language availability filter.
        skip: Number of records to skip for pagination.
        limit: Maximum number of records to return.
        db: Async database session.

    Returns:
        List of questions matching the filters.
    """
    query = select(Question)

    if category:
        query = query.where(Question.category == category)
    if difficulty:
        query = query.where(Question.difficulty == difficulty)
    if language:
        lang_col = getattr(Question, f"question_text_{language}", None)
        if lang_col is not None:
            query = query.where(lang_col.isnot(None))

    query = query.offset(skip).limit(limit)
    result = await db.execute(query)
    return list(result.scalars().all())


@router.get("/{question_id}", response_model=QuestionResponse)
async def get_question(
    question_id: str,
    db: AsyncSession = Depends(get_db),
) -> Question:
    """Get a single question by ID.

    Args:
        question_id: The UUID of the question.
        db: Async database session.

    Returns:
        The question data.
    """
    result = await db.execute(select(Question).where(Question.id == question_id))
    question = result.scalar_one_or_none()
    if not question:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND, detail="Question not found"
        )
    return question


@router.post("/", response_model=QuestionResponse, status_code=status.HTTP_201_CREATED)
async def create_question(
    question_in: QuestionCreate,
    db: AsyncSession = Depends(get_db),
    _current_user: User = Depends(get_current_user),
) -> Question:
    """Create a new question (admin only).

    Args:
        question_in: Question creation data.
        db: Async database session.
        _current_user: Authenticated user (for authorization).

    Returns:
        The created question.
    """
    question = Question(**question_in.model_dump())
    db.add(question)
    await db.flush()
    return question


@router.post("/generate", response_model=list[QuestionResponse])
async def generate_questions(
    request: QuestionGenerateRequest,
    db: AsyncSession = Depends(get_db),
    _current_user: User = Depends(get_current_user),
) -> list[Question]:
    """Generate questions using AI and save them to the database.

    Args:
        request: Generation parameters.
        db: Async database session.
        _current_user: Authenticated user.

    Returns:
        List of generated Question models.
    """
    generator = AIQuestionGenerator()
    generated_dicts = await generator.generate_questions(
        category=request.category,
        difficulty=request.difficulty,
        language=request.language,
        count=request.count,
    )

    questions = []
    for q_dict in generated_dicts:
        # Create a new Question model instance
        question = Question(
            category=q_dict["category"],
            difficulty=q_dict["difficulty"],
            question_type="mcq",  # Default for now
            question_text_ar=q_dict["question_text"] if request.language == "ar" else None,
            question_text_fr=q_dict["question_text"] if request.language == "fr" else None,
            question_text_en=q_dict["question_text"] if request.language == "en" else None,
            options=q_dict["options"],
            correct_answer=q_dict["correct_answer"],
            explanation_ar=q_dict["explanation"] if request.language == "ar" else None,
            explanation_fr=q_dict["explanation"] if request.language == "fr" else None,
            explanation_en=q_dict["explanation"] if request.language == "en" else None,
            source_reference=q_dict.get("source_reference"),
            is_ai_generated=True,
            is_validated=False,
        )
        db.add(question)
        questions.append(question)

    await db.commit()
    for q in questions:
        await db.refresh(q)

    return questions


@router.post("/answer", response_model=AnswerResult)
async def submit_answer(
    answer_in: AnswerSubmit,
    db: AsyncSession = Depends(get_db),
    current_user: User = Depends(get_current_user),
) -> AnswerResult:
    """Submit an answer and receive a scored result.

    Args:
        answer_in: The submitted answer data.
        db: Async database session.
        current_user: The authenticated user.

    Returns:
        Scored result with points breakdown.
    """
    result = await db.execute(select(Question).where(Question.id == answer_in.question_id))
    question = result.scalar_one_or_none()
    if not question:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND, detail="Question not found"
        )

    is_correct = answer_in.answer == question.correct_answer
    streak = 0  # Would be tracked per session in production
    score = ScoringService.calculate_score(
        is_correct=is_correct,
        time_taken_seconds=answer_in.time_taken_seconds,
        streak=streak,
        difficulty=question.difficulty,
    )

    # Update user XP
    if is_correct:
        current_user.xp_points += score["total_points"]
        current_user.level = ScoringService.get_level(current_user.xp_points)

    # Determine explanation language
    explanation = (
        question.explanation_fr or question.explanation_en or question.explanation_ar
    )

    return AnswerResult(
        correct=is_correct,
        correct_answer=question.correct_answer,
        explanation=explanation,
        points_earned=score["total_points"],
        bonus_speed=score["bonus_speed"],
        streak_multiplier=score["streak_multiplier"],
        difficulty_multiplier=score["difficulty_multiplier"],
    )
