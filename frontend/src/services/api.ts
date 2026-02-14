import axios, { InternalAxiosRequestConfig } from 'axios';
import { UserProfile } from '../types';

import { Platform } from 'react-native';

const getBaseUrl = () => {
  if (process.env.EXPO_PUBLIC_API_URL) return process.env.EXPO_PUBLIC_API_URL;
  // Use your machine's local IP so both emulator and physical devices can reach it
  return 'http://localhost:8000/api/v1';
};

const API_BASE_URL = getBaseUrl();

const apiClient = axios.create({
  baseURL: API_BASE_URL,
  timeout: 10000,
  headers: {
    'Content-Type': 'application/json',
  },
});

let authToken: string | null = null;

export const setAuthToken = (token: string | null): void => {
  authToken = token;
};

apiClient.interceptors.request.use(
  (config: InternalAxiosRequestConfig) => {
    if (authToken && config.headers) {
      config.headers.Authorization = `Bearer ${authToken}`;
    }
    return config;
  },
  (error) => Promise.reject(error)
);

apiClient.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response?.status === 401) {
      authToken = null;
    }
    // Extract backend error message if available
    const errorMessage = error.response?.data?.detail || error.message || 'An unexpected error occurred';
    return Promise.reject(new Error(errorMessage));
  }
);

const api = {
  login: async (
    email: string,
    password: string
  ): Promise<{ user: UserProfile; token: string }> => {
    const response = await apiClient.post('/auth/login', { email, password });
    const { token } = response.data;
    setAuthToken(token);
    return response.data;
  },

  register: async (
    username: string,
    email: string,
    password: string
  ): Promise<{ user: UserProfile; token: string }> => {
    // Sanitize username (no spaces for the actual unique username)
    const sanitizedUsername = username.toLowerCase().replace(/\s+/g, '_');
    const response = await apiClient.post('/auth/register', {
      username: sanitizedUsername,
      email,
      password,
      display_name: username, // Send original input as display_name
    });
    const { token } = response.data;
    setAuthToken(token);
    return response.data;
  },

  getProfile: async (): Promise<UserProfile> => {
    const response = await apiClient.get('/users/profile');
    return response.data;
  },

  generateQuestions: async (
    category: string,
    difficulty: string,
    language: string,
    count: number = 5
  ): Promise<any[]> => {
    const response = await apiClient.post('/questions/generate', {
      category,
      difficulty,
      language,
      count,
    });
    return response.data;
  },

  submitAnswer: async (
    questionId: string,
    answer: string,
    timeTakenSeconds: number
  ): Promise<{
    correct: boolean;
    correct_answer: string;
    explanation?: string;
    points_earned: number;
    bonus_speed: number;
    streak_multiplier: number;
    difficulty_multiplier: number;
  }> => {
    const response = await apiClient.post('/questions/answer', {
      question_id: questionId,
      answer,
      time_taken_seconds: timeTakenSeconds,
    });
    return response.data;
  },

  createGame: async (
    mode: string,
    category: string,
    difficulty: string
  ): Promise<{ sessionId: string }> => {
    const response = await apiClient.post('/games', {
      mode,
      category,
      difficulty,
    });
    return response.data;
  },

  joinGame: async (sessionId: string): Promise<{ joined: boolean }> => {
    const response = await apiClient.post(`/games/${sessionId}/join`);
    return response.data;
  },

  getLeaderboard: async (limit: number = 50): Promise<UserProfile[]> => {
    const response = await apiClient.get('/users/leaderboard', { params: { limit } });
    return response.data;
  },
};

export default api;
