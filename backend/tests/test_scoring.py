"""Tests for the ScoringService."""

from app.services.scoring import ScoringService


class TestCalculateScore:
    """Tests for ScoringService.calculate_score."""

    def test_base_score_correct(self) -> None:
        """A correct answer with no bonuses earns 100 base points."""
        result = ScoringService.calculate_score(
            is_correct=True, time_taken_seconds=10, streak=0, difficulty="easy"
        )
        assert result["base_points"] == 100
        assert result["total_points"] == 100

    def test_base_score_incorrect(self) -> None:
        """An incorrect answer earns 0 points."""
        result = ScoringService.calculate_score(
            is_correct=False, time_taken_seconds=3, streak=5, difficulty="expert"
        )
        assert result["total_points"] == 0
        assert result["base_points"] == 0

    def test_speed_bonus(self) -> None:
        """Answering in under 5 seconds gives a 50-point speed bonus."""
        result = ScoringService.calculate_score(
            is_correct=True, time_taken_seconds=3, streak=0, difficulty="easy"
        )
        assert result["bonus_speed"] == 50
        assert result["total_points"] == 150

    def test_no_speed_bonus(self) -> None:
        """Answering in 5+ seconds gives no speed bonus."""
        result = ScoringService.calculate_score(
            is_correct=True, time_taken_seconds=5, streak=0, difficulty="easy"
        )
        assert result["bonus_speed"] == 0

    def test_streak_multiplier_3(self) -> None:
        """A streak of 3+ gives a 1.5x multiplier."""
        result = ScoringService.calculate_score(
            is_correct=True, time_taken_seconds=10, streak=3, difficulty="easy"
        )
        assert result["streak_multiplier"] == 1.5
        assert result["total_points"] == 150

    def test_streak_multiplier_5(self) -> None:
        """A streak of 5+ gives a 2.0x multiplier."""
        result = ScoringService.calculate_score(
            is_correct=True, time_taken_seconds=10, streak=5, difficulty="easy"
        )
        assert result["streak_multiplier"] == 2.0
        assert result["total_points"] == 200

    def test_streak_multiplier_7(self) -> None:
        """A streak of 7+ gives a 2.5x multiplier."""
        result = ScoringService.calculate_score(
            is_correct=True, time_taken_seconds=10, streak=7, difficulty="easy"
        )
        assert result["streak_multiplier"] == 2.5
        assert result["total_points"] == 250

    def test_difficulty_multiplier(self) -> None:
        """Difficulty multiplier scales points correctly."""
        result_easy = ScoringService.calculate_score(
            is_correct=True, time_taken_seconds=10, streak=0, difficulty="easy"
        )
        result_hard = ScoringService.calculate_score(
            is_correct=True, time_taken_seconds=10, streak=0, difficulty="hard"
        )
        result_expert = ScoringService.calculate_score(
            is_correct=True, time_taken_seconds=10, streak=0, difficulty="expert"
        )
        assert result_easy["difficulty_multiplier"] == 1.0
        assert result_hard["difficulty_multiplier"] == 2.0
        assert result_expert["difficulty_multiplier"] == 3.0
        assert result_hard["total_points"] == 200
        assert result_expert["total_points"] == 300

    def test_combined_scoring(self) -> None:
        """Speed bonus + streak + difficulty all stack correctly."""
        result = ScoringService.calculate_score(
            is_correct=True, time_taken_seconds=3, streak=5, difficulty="hard"
        )
        # (100 + 50) * 2.0 * 2.0 = 600
        assert result["total_points"] == 600
        assert result["bonus_speed"] == 50
        assert result["streak_multiplier"] == 2.0
        assert result["difficulty_multiplier"] == 2.0


class TestGetLevel:
    """Tests for ScoringService.get_level."""

    def test_get_level_student(self) -> None:
        """XP 0-499 should return 'student'."""
        assert ScoringService.get_level(0) == "student"
        assert ScoringService.get_level(499) == "student"

    def test_get_level_connoisseur(self) -> None:
        """XP 500-1999 should return 'connoisseur'."""
        assert ScoringService.get_level(500) == "connoisseur"
        assert ScoringService.get_level(1999) == "connoisseur"

    def test_get_level_scholar(self) -> None:
        """XP 2000-4999 should return 'scholar'."""
        assert ScoringService.get_level(2000) == "scholar"
        assert ScoringService.get_level(4999) == "scholar"

    def test_get_level_savant(self) -> None:
        """XP 5000+ should return 'savant'."""
        assert ScoringService.get_level(5000) == "savant"
        assert ScoringService.get_level(99999) == "savant"


class TestCalculateElo:
    """Tests for ScoringService.calculate_elo."""

    def test_calculate_elo_win(self) -> None:
        """Winning against an equal-rated opponent should increase rating."""
        new_rating = ScoringService.calculate_elo(1000, 1000, 1.0)
        assert new_rating > 1000

    def test_calculate_elo_loss(self) -> None:
        """Losing against an equal-rated opponent should decrease rating."""
        new_rating = ScoringService.calculate_elo(1000, 1000, 0.0)
        assert new_rating < 1000

    def test_calculate_elo_draw(self) -> None:
        """Drawing against an equal-rated opponent should not change rating."""
        new_rating = ScoringService.calculate_elo(1000, 1000, 0.5)
        assert new_rating == 1000
