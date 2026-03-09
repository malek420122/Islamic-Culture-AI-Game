"""Advanced scoring system with rankings and achievements."""

from typing import Dict, List, Optional, Tuple
from datetime import datetime, timezone, timedelta
from enum import Enum
import asyncio

from app.core.database import get_db_session
from app.models.user import User
from app.models.game_session import GameSession, GameParticipant
from sqlalchemy import select, func, desc
from sqlalchemy.orm import selectinload


class AchievementType(Enum):
    FIRST_WIN = "first_win"
    STREAK_MASTER = "streak_master"
    SPEED_DEMON = "speed_demon"
    PERFECT_GAME = "perfect_game"
    KNOWLEDGE_MASTER = "knowledge_master"
    SOCIAL_BUTTERFLY = "social_butterfly"
    DEDICATED_LEARNER = "dedicated_learner"
    CATEGORY_EXPERT = "category_expert"
    EXPLORER = "explorer"
    CHAMPION = "champion"
    MENTOR = "mentor"
    SCHOLAR = "scholar"
    HISTORIAN = "historian"
    SCIENTIST = "scientist"
    PILGRIM = "pilgrim"


class Achievement:
    """Achievement definition."""
    
    def __init__(
        self,
        id: str,
        name: str,
        description: str,
        icon: str,
        xp_reward: int,
        condition: Dict
    ):
        self.id = id
        self.name = name
        self.description = description
        self.icon = icon
        self.xp_reward = xp_reward
        self.condition = condition


class ScoringSystem:
    """Advanced scoring system with achievements and rankings."""
    
    def __init__(self):
        self.achievements = self._load_achievements()
    
    def _load_achievements(self) -> Dict[str, Achievement]:
        """Load achievement definitions."""
        return {
            AchievementType.FIRST_WIN.value: Achievement(
                id="first_win",
                name="Première Victoire",
                description="Gagnez votre premier match multijoueur",
                icon="🏆",
                xp_reward=100,
                condition={"type": "first_win", "value": 1}
            ),
            AchievementType.STREAK_MASTER.value: Achievement(
                id="streak_master",
                name="Maître des Séries",
                description="Obtenez une série de 5 réponses correctes",
                icon="🔥",
                xp_reward=200,
                condition={"type": "streak", "value": 5}
            ),
            AchievementType.SPEED_DEMON.value: Achievement(
                id="speed_demon",
                name="Démon de la Vitesse",
                description="Répondez correctement en moins de 3 secondes",
                icon="⚡",
                xp_reward=150,
                condition={"type": "speed", "value": 3}
            ),
            AchievementType.PERFECT_GAME.value: Achievement(
                id="perfect_game",
                name="Jeu Parfait",
                description="Répondez correctement à toutes les questions d'un match",
                icon="💯",
                xp_reward=500,
                condition={"type": "perfect", "value": 10}
            ),
            AchievementType.KNOWLEDGE_MASTER.value: Achievement(
                id="knowledge_master",
                name="Maître du Savoir",
                description="Atteignez le niveau 'Savant'",
                icon="🎓",
                xp_reward=1000,
                condition={"type": "level", "value": "savant"}
            ),
            AchievementType.SOCIAL_BUTTERFLY.value: Achievement(
                id="social_butterfly",
                name="Papillon Social",
                description="Jouez avec 10 joueurs différents",
                icon="🦋",
                xp_reward=300,
                condition={"type": "unique_players", "value": 10}
            ),
            AchievementType.DEDICATED_LEARNER.value: Achievement(
                id="dedicated_learner",
                name="Apprenant Dédié",
                description="Jouez 7 jours d'affilée",
                icon="📚",
                xp_reward=400,
                condition={"type": "daily_streak", "value": 7}
            ),
            AchievementType.CATEGORY_EXPERT.value: Achievement(
                id="category_expert",
                name="Expert de Catégorie",
                description="Maîtrisez une catégorie spécifique",
                icon="🎯",
                xp_reward=350,
                condition={"type": "category_mastery", "value": 100}
            ),
            AchievementType.EXPLORER.value: Achievement(
                id="explorer",
                name="Explorateur",
                description="Jouez dans toutes les catégories",
                icon="🧭",
                xp_reward=250,
                condition={"type": "all_categories", "value": 4}
            ),
            AchievementType.CHAMPION.value: Achievement(
                id="champion",
                name="Champion",
                description="Gagnez 10 matchs multijoueurs",
                icon="👑",
                xp_reward=600,
                condition={"type": "multiplayer_wins", "value": 10}
            ),
            AchievementType.MENTOR.value: Achievement(
                id="mentor",
                name="Mentor",
                description="Aidez 5 nouveaux joueurs",
                icon="🤝",
                xp_reward=450,
                condition={"type": "mentor_help", "value": 5}
            ),
            AchievementType.SCHOLAR.value: Achievement(
                id="scholar",
                name="Érudit",
                description="Répondez correctement à 500 questions",
                icon="📖",
                xp_reward=800,
                condition={"type": "total_correct", "value": 500}
            ),
            AchievementType.HISTORIAN.value: Achievement(
                id="historian",
                name="Historien",
                description="Maîtrisez la catégorie Histoire",
                icon="🏛️",
                xp_reward=500,
                condition={"type": "category_expert", "category": "history", "value": 50}
            ),
            AchievementType.SCIENTIST.value: Achievement(
                id="scientist",
                name="Scientifique",
                description="Maîtrisez la catégorie Sciences",
                icon="🔬",
                xp_reward=500,
                condition={"type": "category_expert", "category": "sciences", "value": 50}
            ),
            AchievementType.PILGRIM.value: Achievement(
                id="pilgrim",
                name="Pèlerin",
                description="Maîtrisez la catégorie Patrimoine",
                icon="🕌",
                xp_reward=500,
                condition={"type": "category_expert", "category": "heritage", "value": 50}
            )
        }
    
    def calculate_score(
        self,
        base_points: int,
        time_taken: float,
        streak: int,
        difficulty: str,
        is_correct: bool
    ) -> Dict:
        """Calculate score for a single answer."""
        
        if not is_correct:
            return {
                "base_points": 0,
                "speed_bonus": 0,
                "streak_multiplier": 0,
                "difficulty_multiplier": 0,
                "total_points": 0,
                "xp_earned": 0
            }
        
        # Difficulty multipliers
        difficulty_multipliers = {
            "easy": 1.0,
            "medium": 1.5,
            "hard": 2.0,
            "expert": 3.0
        }
        
        difficulty_multiplier = difficulty_multipliers.get(difficulty, 1.0)
        
        # Speed bonus (max 50 points for answering in 1 second or less)
        speed_bonus = max(0, 50 - int(time_taken * 10))
        
        # Streak multiplier (10% bonus per streak point)
        streak_multiplier = 1 + (streak * 0.1)
        
        # Calculate total
        total_points = int(base_points * difficulty_multiplier * streak_multiplier) + speed_bonus
        
        # XP earned (usually 10% of score, minimum 10 XP)
        xp_earned = max(10, int(total_points * 0.1))
        
        return {
            "base_points": base_points,
            "speed_bonus": speed_bonus,
            "streak_multiplier": streak_multiplier,
            "difficulty_multiplier": difficulty_multiplier,
            "total_points": total_points,
            "xp_earned": xp_earned
        }
    
    async def update_user_score(
        self,
        user_id: str,
        score_result: Dict,
        session_data: Dict
    ) -> Dict:
        """Update user score and check for achievements."""
        
        async with get_db_session() as db:
            # Get user
            result = await db.execute(
                select(User).where(User.id == user_id)
            )
            user = result.scalar_one_or_none()
            
            if not user:
                return {"success": False, "error": "User not found"}
            
            # Update XP
            old_xp = user.xp_points
            user.xp_points += score_result["xp_earned"]
            
            # Check level progression
            old_level = user.level
            new_level = self._calculate_level(user.xp_points)
            user.level = new_level
            
            # Update ELO rating
            old_elo = user.elo_rating
            user.elo_rating = self._calculate_elo(
                old_elo,
                session_data.get("opponent_elo", 1000),
                session_data.get("result", "draw")
            )
            
            await db.commit()
            
            # Check for new achievements
            new_achievements = await self._check_achievements(user_id, score_result, session_data)
            
            return {
                "success": True,
                "old_xp": old_xp,
                "new_xp": user.xp_points,
                "xp_gained": score_result["xp_earned"],
                "old_level": old_level,
                "new_level": new_level,
                "old_elo": old_elo,
                "new_elo": user.elo_rating,
                "new_achievements": new_achievements
            }
    
    def _calculate_level(self, xp_points: int) -> str:
        """Calculate user level based on XP."""
        if xp_points >= 10000:
            return "savant"
        elif xp_points >= 5000:
            return "scholar"
        elif xp_points >= 2000:
            return "connoisseur"
        else:
            return "student"
    
    def _calculate_elo(self, player_elo: int, opponent_elo: int, result: str) -> int:
        """Calculate new ELO rating."""
        
        K = 32  # K-factor for rating changes
        
        # Expected score
        expected_score = 1 / (1 + 10 ** ((opponent_elo - player_elo) / 400))
        
        # Actual score
        if result == "win":
            actual_score = 1.0
        elif result == "loss":
            actual_score = 0.0
        else:
            actual_score = 0.5
        
        # New rating
        new_elo = player_elo + K * (actual_score - expected_score)
        
        return int(new_elo)
    
    async def get_leaderboard(
        self,
        limit: int = 50,
        category: Optional[str] = None,
        time_period: str = "all_time"
    ) -> List[Dict]:
        """Get global leaderboard."""
        
        async with get_db_session() as db:
            # Base query
            query = select(User).order_by(desc(User.elo_rating))
            
            # Filter by time period if needed
            if time_period == "weekly":
                # This would require tracking recent games
                pass  # Implementation would need game history table
            elif time_period == "monthly":
                pass  # Implementation would need game history table
            
            # Execute query
            result = await db.execute(query.limit(limit))
            users = result.scalars().all()
            
            leaderboard = []
            for i, user in enumerate(users, 1):
                leaderboard.append({
                    "rank": i,
                    "user_id": user.id,
                    "username": user.username,
                    "display_name": user.display_name,
                    "xp_points": user.xp_points,
                    "level": user.level,
                    "elo_rating": user.elo_rating,
                    "rank_change": 0  # Would need historical data
                })
            
            return leaderboard
    
    async def get_user_rank(self, user_id: str) -> Dict:
        """Get user's rank and statistics."""
        
        async with get_db_session() as db:
            # Get user
            result = await db.execute(
                select(User).where(User.id == user_id)
            )
            user = result.scalar_one_or_none()
            
            if not user:
                return {"success": False, "error": "User not found"}
            
            # Get global rank
            rank_result = await db.execute(
                select(func.count(User.id)).where(User.elo_rating > user.elo_rating)
            )
            global_rank = rank_result.scalar() + 1
            
            # Get total players
            total_result = await db.execute(
                select(func.count(User.id))
            )
            total_players = total_result.scalar()
            
            # Calculate percentile
            percentile = ((total_players - global_rank) / total_players) * 100
            
            return {
                "success": True,
                "global_rank": global_rank,
                "total_players": total_players,
                "percentile": round(percentile, 2),
                "user_stats": {
                    "username": user.username,
                    "display_name": user.display_name,
                    "xp_points": user.xp_points,
                    "level": user.level,
                    "elo_rating": user.elo_rating
                }
            }
    
    async def _check_achievements(
        self,
        user_id: str,
        score_result: Dict,
        session_data: Dict
    ) -> List[Dict]:
        """Check for new achievements."""
        
        new_achievements = []
        
        # This would require tracking user achievements in a separate table
        # For now, we'll simulate the logic
        
        # Check speed achievement
        if score_result.get("speed_bonus", 0) >= 40:
            new_achievements.append({
                "achievement_id": AchievementType.SPEED_DEMON.value,
                "unlocked_at": datetime.now(timezone.utc).isoformat()
            })
        
        # Check streak achievement
        if session_data.get("streak", 0) >= 5:
            new_achievements.append({
                "achievement_id": AchievementType.STREAK_MASTER.value,
                "unlocked_at": datetime.now(timezone.utc).isoformat()
            })
        
        # Check perfect game
        if session_data.get("perfect_game", False):
            new_achievements.append({
                "achievement_id": AchievementType.PERFECT_GAME.value,
                "unlocked_at": datetime.now(timezone.utc).isoformat()
            })
        
        return new_achievements
    
    async def get_user_achievements(self, user_id: str) -> List[Dict]:
        """Get user's achievements."""
        
        # This would query from an achievements table
        # For now, return empty list
        return []
    
    def get_level_info(self, xp_points: int) -> Dict:
        """Get level information for given XP."""
        
        levels = [
            {"name": "student", "min_xp": 0, "max_xp": 2000},
            {"name": "connoisseur", "min_xp": 2000, "max_xp": 5000},
            {"name": "scholar", "min_xp": 5000, "max_xp": 10000},
            {"name": "savant", "min_xp": 10000, "max_xp": float('inf')}
        ]
        
        for level in levels:
            if level["min_xp"] <= xp_points < level["max_xp"]:
                progress = (xp_points - level["min_xp"]) / (level["max_xp"] - level["min_xp"])
                return {
                    "level": level["name"],
                    "level_number": levels.index(level) + 1,
                    "min_xp": level["min_xp"],
                    "max_xp": level["max_xp"],
                    "current_xp": xp_points,
                    "progress": min(progress, 1.0),
                    "xp_to_next": level["max_xp"] - xp_points
                }
        
        return {
            "level": "savant",
            "level_number": 4,
            "min_xp": 10000,
            "max_xp": float('inf'),
            "current_xp": xp_points,
            "progress": 1.0,
            "xp_to_next": 0
        }


# Global instance
scoring_system = ScoringSystem()
