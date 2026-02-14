"""Tests for the AIQuestionGenerator service."""

import pytest

from app.services.ai_generator import AIQuestionGenerator


@pytest.fixture
def generator() -> AIQuestionGenerator:
    """Provide an AIQuestionGenerator instance."""
    return AIQuestionGenerator()


class TestGenerateQuestions:
    """Tests for AIQuestionGenerator.generate_questions."""

    @pytest.mark.asyncio
    async def test_generate_questions_returns_list(
        self, generator: AIQuestionGenerator
    ) -> None:
        """generate_questions should return a list of the requested count."""
        result = await generator.generate_questions(
            category="history", difficulty="medium", language="en", count=3
        )
        assert isinstance(result, list)
        assert len(result) == 3

    @pytest.mark.asyncio
    async def test_generated_question_structure(
        self, generator: AIQuestionGenerator
    ) -> None:
        """Each generated question should have the required keys."""
        result = await generator.generate_questions(
            category="sciences", difficulty="easy", language="fr", count=1
        )
        question = result[0]
        assert "question_text" in question
        assert "options" in question
        assert "correct_answer" in question
        assert "explanation" in question
        assert "source_reference" in question
        assert question["category"] == "sciences"
        assert question["difficulty"] == "easy"
        assert question["is_ai_generated"] is True


class TestValidateQuestion:
    """Tests for AIQuestionGenerator.validate_question."""

    @pytest.mark.asyncio
    async def test_validate_question_valid(
        self, generator: AIQuestionGenerator
    ) -> None:
        """A well-formed question should pass validation."""
        question = {
            "question_text": "What is the first pillar of Islam?",
            "options": [
                {"text": "Shahada", "key": "A"},
                {"text": "Salah", "key": "B"},
                {"text": "Zakat", "key": "C"},
                {"text": "Hajj", "key": "D"},
            ],
            "correct_answer": "A",
            "explanation": "Shahada is the declaration of faith.",
        }
        result = await generator.validate_question(question)
        assert result["is_valid"] is True
        assert result["errors"] == []

    @pytest.mark.asyncio
    async def test_validate_question_invalid(
        self, generator: AIQuestionGenerator
    ) -> None:
        """A question missing required fields should fail validation."""
        question = {
            "question_text": "Incomplete question",
            "options": [],
        }
        result = await generator.validate_question(question)
        assert result["is_valid"] is False
        assert len(result["errors"]) > 0
