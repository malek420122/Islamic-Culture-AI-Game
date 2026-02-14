"""Scoring service for calculating points, levels, and ELO ratings."""


class ScoringService:
    """Service for all scoring-related calculations in the game."""

    # Difficulty multipliers
    DIFFICULTY_MULTIPLIERS: dict[str, float] = {
        "easy": 1.0,
        "medium": 1.5,
        "hard": 2.0,
        "expert": 3.0,
    }

    # Level thresholds
    LEVEL_THRESHOLDS: list[tuple[int, str]] = [
        (5000, "savant"),
        (2000, "scholar"),
        (500, "connoisseur"),
        (0, "student"),
    ]

    @staticmethod
    def calculate_score(
        is_correct: bool,
        time_taken_seconds: float,
        streak: int,
        difficulty: str,
    ) -> dict:
        """Calculate the score for a single answer.

        Args:
            is_correct: Whether the answer was correct.
            time_taken_seconds: Time taken to answer in seconds.
            streak: Current streak of correct answers.
            difficulty: Question difficulty level.

        Returns:
            Dict with base_points, bonus_speed, streak_multiplier,
            difficulty_multiplier, and total_points.
        """
        if not is_correct:
            return {
                "base_points": 0,
                "bonus_speed": 0,
                "streak_multiplier": 1.0,
                "difficulty_multiplier": 1.0,
                "total_points": 0,
            }

        base_points = 100
        bonus_speed = 50 if time_taken_seconds < 5 else 0

        match streak:
            case s if s >= 7:
                streak_multiplier = 2.5
            case s if s >= 5:
                streak_multiplier = 2.0
            case s if s >= 3:
                streak_multiplier = 1.5
            case _:
                streak_multiplier = 1.0

        difficulty_multiplier = ScoringService.DIFFICULTY_MULTIPLIERS.get(
            difficulty, 1.0
        )

        total_points = int(
            (base_points + bonus_speed) * streak_multiplier * difficulty_multiplier
        )

        return {
            "base_points": base_points,
            "bonus_speed": bonus_speed,
            "streak_multiplier": streak_multiplier,
            "difficulty_multiplier": difficulty_multiplier,
            "total_points": total_points,
        }

    @staticmethod
    def get_level(xp_points: int) -> str:
        """Determine the player level based on XP points.

        Args:
            xp_points: Total experience points.

        Returns:
            Level name string.
        """
        for threshold, level in ScoringService.LEVEL_THRESHOLDS:
            if xp_points >= threshold:
                return level
        return "student"

    @staticmethod
    def calculate_elo(
        player_rating: int, opponent_rating: int, result: float
    ) -> int:
        """Calculate new ELO rating after a match.

        Args:
            player_rating: Current player ELO rating.
            opponent_rating: Opponent's ELO rating.
            result: Match result (1.0 = win, 0.5 = draw, 0.0 = loss).

        Returns:
            New ELO rating for the player.
        """
        k_factor = 32
        expected = 1 / (1 + 10 ** ((opponent_rating - player_rating) / 400))
        new_rating = player_rating + int(k_factor * (result - expected))
        return new_rating
