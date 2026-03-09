import axios from 'axios';
import { UserProfile } from '../types';
import { firebaseService } from './firebaseService';

export const API_BASE_URL = process.env.REACT_APP_API_URL || 'http://localhost:8000';

const apiClient = axios.create({
  baseURL: `${API_BASE_URL}/api/v1`,
  timeout: 10000,
});

// Add auth interceptor to include Firebase token
apiClient.interceptors.request.use(async (config) => {
  try {
    const token = await firebaseService.getIdToken();
    if (token) {
      config.headers = config.headers || {};
      (config.headers as any)['Authorization'] = `Bearer ${token}`;
    }
  } catch (error) {
    console.warn('Failed to get Firebase token:', error);
  }
  return config;
});

const api = {
  // Auth methods (using Firebase)
  login: async (email: string, password: string) => {
    const result = await firebaseService.signIn(email, password);
    const profile = await firebaseService.getUserProfile();
    return { user: profile, token: await result.user.getIdToken() };
  },

  register: async (email: string, password: string, displayName?: string) => {
    const result = await firebaseService.signUp(email, password, displayName);
    const profile = await firebaseService.getUserProfile();
    return { user: profile, token: await result.user.getIdToken() };
  },

  getProfile: async (): Promise<UserProfile> => {
    const profile = await firebaseService.getUserProfile();
    if (!profile) throw new Error('User not found');
    return profile;
  },

  // AI Questions
  generateQuestions: async (category: string, difficulty: string, language: string, count: number = 5): Promise<any[]> => {
    const response = await apiClient.post('/ai/generate', { 
      category, 
      difficulty, 
      language, 
      count 
    });
    return response.data.questions;
  },

  submitAnswer: async (questionId: string, selectedAnswer: string): Promise<any> => {
    const response = await apiClient.post('/scoring/calculate', {
      base_points: 100,
      time_taken: 0,
      streak: 0,
      difficulty: 'medium',
      is_correct: selectedAnswer === 'correct' // This should be determined by the game logic
    });
    return response.data.score_result;
  },

  // Multiplayer games
  createGame: async (gameData: any): Promise<{ sessionId: string }> => {
    const response = await apiClient.post('/multiplayer/sessions/create', gameData);
    return response.data;
  },

  joinGame: async (sessionId: string, username: string): Promise<{ joined: boolean }> => {
    const response = await apiClient.post('/multiplayer/sessions/join', {
      session_id: sessionId,
      username
    });
    return response.data;
  },

  // Leaderboard
  getLeaderboard: async (limit: number = 50, category?: string): Promise<any[]> => {
    const response = await apiClient.get('/scoring/leaderboard', {
      params: { limit, category }
    });
    return response.data.leaderboard;
  },

  // User stats
  getUserRank: async (userId: string): Promise<any> => {
    const response = await apiClient.get(`/scoring/rank/${userId}`);
    return response.data;
  },

  getUserAchievements: async (userId: string): Promise<any[]> => {
    const response = await apiClient.get(`/scoring/achievements/${userId}`);
    return response.data.achievements;
  },

  // Categories and difficulties
  getCategories: async (): Promise<string[]> => {
    const response = await apiClient.get('/ai/categories');
    return response.data.categories;
  },

  getDifficulties: async (): Promise<string[]> => {
    const response = await apiClient.get('/ai/difficulties');
    return response.data.difficulties;
  },
};

export default api;
