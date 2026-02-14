import { createSlice, PayloadAction } from '@reduxjs/toolkit';

export interface GameQuestion {
  id: string;
  text: string;
  options: { id: string; text: string; isCorrect: boolean }[];
  category: string;
  difficulty: string;
  timeLimit: number;
  explanation?: string;
}

export interface GameSession {
  id: string;
  mode: 'solo' | 'duel' | 'cooperative' | 'tournament';
  category: string;
  difficulty: string;
  totalQuestions: number;
  currentQuestionIndex: number;
}

interface GameState {
  currentSession: GameSession | null;
  currentQuestion: GameQuestion | null;
  score: number;
  streak: number;
  timeRemaining: number;
  status: 'idle' | 'waiting' | 'playing' | 'finished';
}

const initialState: GameState = {
  currentSession: null,
  currentQuestion: null,
  score: 0,
  streak: 0,
  timeRemaining: 0,
  status: 'idle',
};

const gameSlice = createSlice({
  name: 'game',
  initialState,
  reducers: {
    setSession: (state, action: PayloadAction<GameSession>) => {
      state.currentSession = action.payload;
    },
    setQuestion: (state, action: PayloadAction<GameQuestion>) => {
      state.currentQuestion = action.payload;
      state.timeRemaining = action.payload.timeLimit;
    },
    incrementScore: (state, action: PayloadAction<number>) => {
      state.score += action.payload;
    },
    incrementStreak: (state) => {
      state.streak += 1;
    },
    resetStreak: (state) => {
      state.streak = 0;
    },
    setStatus: (state, action: PayloadAction<GameState['status']>) => {
      state.status = action.payload;
    },
    setTimeRemaining: (state, action: PayloadAction<number>) => {
      state.timeRemaining = action.payload;
    },
    resetGame: (state) => {
      state.currentSession = null;
      state.currentQuestion = null;
      state.score = 0;
      state.streak = 0;
      state.timeRemaining = 0;
      state.status = 'idle';
    },
  },
});

export const {
  setSession,
  setQuestion,
  incrementScore,
  incrementStreak,
  resetStreak,
  setStatus,
  setTimeRemaining,
  resetGame,
} = gameSlice.actions;
export default gameSlice.reducer;
