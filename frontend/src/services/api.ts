import axios from 'axios';
import { UserProfile } from '../types';

const API_BASE_URL = process.env.REACT_APP_API_URL || 'http://localhost:8000/api/v1';

const apiClient = axios.create({
  baseURL: API_BASE_URL,
  timeout: 10000,
});

const api = {
  login: async (email: string, password: string): Promise<{ user: UserProfile; token: string }> => {
    const response = await apiClient.post('/auth/login', { email, password });
    return response.data;
  },

  register: async (email: string, password: string, username: string): Promise<{ user: UserProfile; token: string }> => {
    const response = await apiClient.post('/auth/register', { email, password, username });
    return response.data;
  },

  getProfile: async (): Promise<UserProfile> => {
    const response = await apiClient.get('/auth/me');
    return response.data;
  },

  generateQuestions: async (category: string, difficulty: string, language: string, count: number = 5): Promise<any[]> => {
    const response = await apiClient.post('/questions/generate', { category, difficulty, language, count });
    return response.data;
  },

  submitAnswer: async (questionId: string, selectedAnswer: string): Promise<any> => {
    const response = await apiClient.post('/questions/answer', { question_id: questionId, answer: selectedAnswer });
    return response.data;
  },

  createGame: async (mode: string): Promise<{ sessionId: string }> => {
    const response = await apiClient.post('/games/', { mode });
    return response.data;
  },

  joinGame: async (sessionId: string): Promise<{ joined: boolean }> => {
    const response = await apiClient.post(`/games/${sessionId}/join`);
    return response.data;
  },

  getLeaderboard: async (): Promise<UserProfile[]> => {
    const response = await apiClient.get('/leaderboard/');
    return response.data;
  },
};

export default api;
