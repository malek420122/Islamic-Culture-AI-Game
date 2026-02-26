"""Multiplayer game session manager with real-time capabilities."""

import asyncio
import json
from typing import Dict, List, Optional, Set
from datetime import datetime, timezone
from enum import Enum
import uuid

from app.core.database import get_db_session
from app.models.game_session import GameSession, GameParticipant
from app.models.user import User
from app.models.question import Question
from sqlalchemy import select, update
from sqlalchemy.orm import selectinload


class GameStatus(Enum):
    WAITING = "waiting"
    PLAYING = "playing"
    FINISHED = "finished"
    CANCELLED = "cancelled"


class GameMode(Enum):
    SOLO = "solo"
    DUEL = "duel"
    COOPERATIVE = "cooperative"
    TOURNAMENT = "tournament"


class MultiplayerManager:
    """Manages multiplayer game sessions and real-time updates."""
    
    def __init__(self):
        self.active_sessions: Dict[str, Dict] = {}
        self.player_sessions: Dict[str, str] = {}  # player_id -> session_id
        self.socket_connections: Dict[str, Set[str]] = {}  # session_id -> set of socket_ids
    
    async def create_session(
        self,
        host_id: str,
        game_mode: GameMode,
        category: str,
        difficulty: str,
        max_players: int = 2,
        is_private: bool = False
    ) -> str:
        """Create a new game session."""
        
        session_id = str(uuid.uuid4())
        
        session_data = {
            "id": session_id,
            "host_id": host_id,
            "game_mode": game_mode.value,
            "category": category,
            "difficulty": difficulty,
            "max_players": max_players,
            "is_private": is_private,
            "status": GameStatus.WAITING.value,
            "participants": {},
            "current_question_index": 0,
            "questions": [],
            "start_time": None,
            "end_time": None,
            "created_at": datetime.now(timezone.utc).isoformat()
        }
        
        # Add host as first participant
        session_data["participants"][host_id] = {
            "user_id": host_id,
            "username": f"Player_{host_id[:8]}",  # Will be updated from DB
            "score": 0,
            "streak": 0,
            "is_ready": False,
            "joined_at": datetime.now(timezone.utc).isoformat()
        }
        
        self.active_sessions[session_id] = session_data
        self.player_sessions[host_id] = session_id
        
        # Save to database
        await self._save_session_to_db(session_data)
        
        return session_id
    
    async def join_session(self, session_id: str, player_id: str, username: str) -> bool:
        """Join an existing game session."""
        
        if session_id not in self.active_sessions:
            return False
        
        session = self.active_sessions[session_id]
        
        # Check if session is full
        if len(session["participants"]) >= session["max_players"]:
            return False
        
        # Check if player is already in session
        if player_id in session["participants"]:
            return True
        
        # Check if player is in another session
        if player_id in self.player_sessions:
            await self.leave_session(player_id)
        
        # Add player to session
        session["participants"][player_id] = {
            "user_id": player_id,
            "username": username,
            "score": 0,
            "streak": 0,
            "is_ready": False,
            "joined_at": datetime.now(timezone.utc).isoformat()
        }
        
        self.player_sessions[player_id] = session_id
        
        # Update database
        await self._add_participant_to_db(session_id, player_id)
        
        return True
    
    async def leave_session(self, player_id: str) -> bool:
        """Leave a game session."""
        
        if player_id not in self.player_sessions:
            return False
        
        session_id = self.player_sessions[player_id]
        session = self.active_sessions.get(session_id)
        
        if not session:
            del self.player_sessions[player_id]
            return False
        
        # Remove player from session
        if player_id in session["participants"]:
            del session["participants"][player_id]
        
        del self.player_sessions[player_id]
        
        # Update database
        await self._remove_participant_from_db(session_id, player_id)
        
        # If host left and no players left, cancel session
        if session["host_id"] == player_id and not session["participants"]:
            session["status"] = GameStatus.CANCELLED.value
            await self._update_session_in_db(session_id, {"status": GameStatus.CANCELLED.value})
        
        return True
    
    async def set_player_ready(self, player_id: str, ready: bool) -> bool:
        """Set player ready status."""
        
        if player_id not in self.player_sessions:
            return False
        
        session_id = self.player_sessions[player_id]
        session = self.active_sessions.get(session_id)
        
        if not session or player_id not in session["participants"]:
            return False
        
        session["participants"][player_id]["is_ready"] = ready
        
        # Check if all players are ready
        all_ready = all(
            p["is_ready"] for p in session["participants"].values()
        )
        
        # If all ready and enough players, start game
        if all_ready and len(session["participants"]) >= 2:
            await self.start_session(session_id)
        
        return True
    
    async def start_session(self, session_id: str) -> bool:
        """Start a game session."""
        
        if session_id not in self.active_sessions:
            return False
        
        session = self.active_sessions[session_id]
        
        if session["status"] != GameStatus.WAITING.value:
            return False
        
        # Generate questions for the session
        from app.services.enhanced_ai_generator import ai_generator
        
        questions = await ai_generator.generate_question_batch(
            count=10,  # 10 questions per session
            category=session["category"],
            difficulty=session["difficulty"],
            language="fr"  # Can be made dynamic
        )
        
        session["questions"] = questions
        session["status"] = GameStatus.PLAYING.value
        session["start_time"] = datetime.now(timezone.utc).isoformat()
        session["current_question_index"] = 0
        
        # Reset player scores and ready status
        for participant in session["participants"].values():
            participant["score"] = 0
            participant["streak"] = 0
            participant["is_ready"] = False
        
        # Update database
        await self._update_session_in_db(session_id, {
            "status": GameStatus.PLAYING.value,
            "start_time": session["start_time"],
            "questions": json.dumps(questions)
        })
        
        return True
    
    async def submit_answer(
        self,
        player_id: str,
        question_index: int,
        answer: str,
        time_taken: float
    ) -> Dict:
        """Submit an answer for a question."""
        
        if player_id not in self.player_sessions:
            return {"success": False, "error": "Not in a session"}
        
        session_id = self.player_sessions[player_id]
        session = self.active_sessions.get(session_id)
        
        if not session or session["status"] != GameStatus.PLAYING.value:
            return {"success": False, "error": "Session not active"}
        
        if question_index != session["current_question_index"]:
            return {"success": False, "error": "Wrong question index"}
        
        if question_index >= len(session["questions"]):
            return {"success": False, "error": "Invalid question index"}
        
        question = session["questions"][question_index]
        participant = session["participants"][player_id]
        
        # Check if answer is correct
        is_correct = answer == question["correct_answer"]
        
        # Calculate score
        base_points = 100
        time_bonus = max(0, 50 - int(time_taken))  # Bonus for speed
        streak_multiplier = 1 + (participant["streak"] * 0.1) if is_correct else 0
        difficulty_multiplier = {
            "easy": 1,
            "medium": 1.5,
            "hard": 2,
            "expert": 3
        }.get(session["difficulty"], 1)
        
        total_points = int(base_points * difficulty_multiplier * streak_multiplier) + time_bonus if is_correct else 0
        
        # Update participant stats
        if is_correct:
            participant["score"] += total_points
            participant["streak"] += 1
        else:
            participant["streak"] = 0
        
        result = {
            "success": True,
            "is_correct": is_correct,
            "points_earned": total_points,
            "correct_answer": question["correct_answer"],
            "explanation": question["explanation"],
            "new_score": participant["score"],
            "new_streak": participant["streak"]
        }
        
        # Check if question is complete (all players answered)
        # This would need tracking of who answered what
        # For now, we'll move to next question after a delay
        
        return result
    
    async def next_question(self, session_id: str) -> Dict:
        """Move to the next question."""
        
        if session_id not in self.active_sessions:
            return {"success": False, "error": "Session not found"}
        
        session = self.active_sessions[session_id]
        session["current_question_index"] += 1
        
        # Check if game is finished
        if session["current_question_index"] >= len(session["questions"]):
            await self.finish_session(session_id)
            return {"success": True, "game_finished": True}
        
        return {
            "success": True,
            "question_index": session["current_question_index"],
            "question": session["questions"][session["current_question_index"]]
        }
    
    async def finish_session(self, session_id: str) -> bool:
        """Finish a game session."""
        
        if session_id not in self.active_sessions:
            return False
        
        session = self.active_sessions[session_id]
        session["status"] = GameStatus.FINISHED.value
        session["end_time"] = datetime.now(timezone.utc).isoformat()
        
        # Calculate final rankings
        participants = list(session["participants"].values())
        participants.sort(key=lambda x: x["score"], reverse=True)
        
        # Update database
        await self._update_session_in_db(session_id, {
            "status": GameStatus.FINISHED.value,
            "end_time": session["end_time"]
        })
        
        # Update user scores in database
        for i, participant in enumerate(participants):
            await self._update_user_score(
                participant["user_id"],
                participant["score"],
                i + 1  # Rank
            )
        
        return True
    
    async def get_session_info(self, session_id: str) -> Optional[Dict]:
        """Get session information."""
        return self.active_sessions.get(session_id)
    
    async def get_player_session(self, player_id: str) -> Optional[Dict]:
        """Get the session a player is in."""
        if player_id not in self.player_sessions:
            return None
        
        session_id = self.player_sessions[player_id]
        return self.active_sessions.get(session_id)
    
    async def get_available_sessions(self, category: Optional[str] = None) -> List[Dict]:
        """Get list of available public sessions."""
        available = []
        
        for session_id, session in self.active_sessions.items():
            if (
                session["status"] == GameStatus.WAITING.value
                and not session["is_private"]
                and len(session["participants"]) < session["max_players"]
                and (category is None or session["category"] == category)
            ):
                available.append({
                    "id": session_id,
                    "category": session["category"],
                    "difficulty": session["difficulty"],
                    "game_mode": session["game_mode"],
                    "current_players": len(session["participants"]),
                    "max_players": session["max_players"],
                    "host_username": list(session["participants"].values())[0]["username"]
                })
        
        return available
    
    async def _save_session_to_db(self, session_data: Dict):
        """Save session to database."""
        async with get_db_session() as db:
            db_session = GameSession(
                id=session_data["id"],
                mode=session_data["game_mode"],
                category=session_data["category"],
                difficulty=session_data["difficulty"],
                status=session_data["status"],
                created_at=datetime.fromisoformat(session_data["created_at"])
            )
            db.add(db_session)
            await db.commit()
    
    async def _add_participant_to_db(self, session_id: str, player_id: str):
        """Add participant to database."""
        async with get_db_session() as db:
            participant = GameParticipant(
                session_id=session_id,
                user_id=player_id,
                score=0,
                streak=0,
                is_ready=False
            )
            db.add(participant)
            await db.commit()
    
    async def _remove_participant_from_db(self, session_id: str, player_id: str):
        """Remove participant from database."""
        async with get_db_session() as db:
            result = await db.execute(
                update(GameParticipant)
                .where(GameParticipant.session_id == session_id)
                .where(GameParticipant.user_id == player_id)
                .values(is_active=False)
            )
            await db.commit()
    
    async def _update_session_in_db(self, session_id: str, updates: Dict):
        """Update session in database."""
        async with get_db_session() as db:
            result = await db.execute(
                update(GameSession)
                .where(GameSession.id == session_id)
                .values(**updates)
            )
            await db.commit()
    
    async def _update_user_score(self, user_id: str, score: int, rank: int):
        """Update user score and rank in database."""
        async with get_db_session() as db:
            # Get user
            result = await db.execute(
                select(User).where(User.id == user_id)
            )
            user = result.scalar_one_or_none()
            
            if user:
                # Update XP and level
                user.xp_points += score
                
                # Update level based on XP
                if user.xp_points >= 10000:
                    user.level = "savant"
                elif user.xp_points >= 5000:
                    user.level = "scholar"
                elif user.xp_points >= 2000:
                    user.level = "connoisseur"
                else:
                    user.level = "student"
                
                # Update ELO rating
                user.elo_rating += rank * 10  # Simple ELO update
                
                await db.commit()


# Global instance
multiplayer_manager = MultiplayerManager()
