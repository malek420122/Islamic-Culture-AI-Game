export interface UserProfile {
  id: string;
  username: string;
  email: string;
  display_name: string;
  preferred_language: 'ar' | 'fr' | 'en';
  xp_points: number;
  level: string;
  elo_rating: number;
  rank?: number;
}

export interface User {
  id: string;
  email: string;
  token: string;
  profile: UserProfile;
}

export interface QuestionOption {
  id: string;
  text: string;
  isCorrect: boolean;
}

export interface Question {
  id: string;
  text: string;
  options: QuestionOption[];
  category: string;
  difficulty: 'easy' | 'medium' | 'hard' | 'expert';
  language: string;
  explanation?: string;
  timeLimit: number;
}

export interface GameParticipant {
  userId: string;
  username: string;
  score: number;
  streak: number;
  isReady: boolean;
}

export interface GameSession {
  id: string;
  mode: 'solo' | 'duel' | 'cooperative' | 'tournament';
  category: string;
  difficulty: string;
  participants: GameParticipant[];
  currentQuestionIndex: number;
  totalQuestions: number;
  status: 'waiting' | 'playing' | 'finished';
  createdAt: string;
}

export interface ScoreResult {
  basePoints: number;
  speedBonus: number;
  streakMultiplier: number;
  difficultyMultiplier: number;
  totalPoints: number;
  xpEarned: number;
  newLevel?: number;
}

export interface LevelInfo {
  level: number;
  title: string;
  minXP: number;
  maxXP: number;
  currentXP: number;
}

export type RootStackParamList = {
  Auth: undefined;
  Main: undefined;
  GameStack: undefined;
};

export type AuthStackParamList = {
  Login: undefined;
  Register: undefined;
};

export type MainTabParamList = {
  Home: undefined;
  Game: undefined;
  Leaderboard: undefined;
  Profile: undefined;
  Chatbot: undefined;
};

export type GameStackParamList = {
  GameMode: undefined;
  DuelSetup: undefined;
  Quiz: { sessionId: string; opponentName?: string };
  Results: { scoreResult: ScoreResult; opponentScore?: number; opponentName?: string };
  Settings: undefined;
};
