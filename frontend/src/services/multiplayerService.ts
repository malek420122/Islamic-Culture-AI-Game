import { io, Socket } from 'socket.io-client';
import { API_BASE_URL } from './api';
import { firebaseService } from './firebaseService';

export interface GameSession {
  id: string;
  host_id: string;
  game_mode: 'solo' | 'duel' | 'cooperative' | 'tournament';
  category: string;
  difficulty: string;
  max_players: number;
  is_private: boolean;
  status: 'waiting' | 'playing' | 'finished' | 'cancelled';
  participants: Record<string, Participant>;
  current_question_index: number;
  questions: Question[];
  start_time?: string;
  end_time?: string;
  created_at: string;
}

export interface Participant {
  user_id: string;
  username: string;
  score: number;
  streak: number;
  is_ready: boolean;
  joined_at: string;
}

export interface Question {
  id: string;
  question_text: string;
  options: Array<{ key: string; text: string }>;
  correct_answer: string;
  explanation: string;
  category: string;
  difficulty: string;
  question_type: string;
  is_ai_generated: boolean;
  is_validated: boolean;
  language: string;
  source_reference?: string;
}

export interface AnswerResult {
  success: boolean;
  is_correct?: boolean;
  points_earned?: number;
  correct_answer?: string;
  explanation?: string;
  new_score?: number;
  new_streak?: number;
  error?: string;
}

class MultiplayerService {
  private socket: Socket | null = null;
  private currentSession: GameSession | null = null;
  private listeners: Map<string, Function[]> = new Map();

  constructor() {
    this.setupSocket();
  }

  private setupSocket() {
    this.socket = io(API_BASE_URL.replace('/api', ''), {
      transports: ['websocket'],
      timeout: 5000,
    });

    this.socket.on('connect', () => {
      console.log('Connected to multiplayer server');
      this.emit('connected', {});
    });

    this.socket.on('disconnect', () => {
      console.log('Disconnected from multiplayer server');
      this.emit('disconnected', {});
    });

    this.socket.on('player_joined', (data: any) => {
      this.emit('playerJoined', data);
    });

    this.socket.on('player_left', (data: any) => {
      this.emit('playerLeft', data);
    });

    this.socket.on('game_update', (data: any) => {
      this.emit('gameUpdate', data);
    });

    this.socket.on('session_update', (session: GameSession) => {
      this.currentSession = session;
      this.emit('sessionUpdate', session);
    });

    this.socket.on('question_started', (data: { question: Question; time_limit: number }) => {
      this.emit('questionStarted', data);
    });

    this.socket.on('answer_result', (result: AnswerResult) => {
      this.emit('answerResult', result);
    });

    this.socket.on('game_finished', (data: { results: any[]; rankings: any[] }) => {
      this.emit('gameFinished', data);
    });
  }

  // Event management
  on(event: string, callback: Function) {
    if (!this.listeners.has(event)) {
      this.listeners.set(event, []);
    }
    this.listeners.get(event)?.push(callback);
  }

  off(event: string, callback: Function) {
    const callbacks = this.listeners.get(event);
    if (callbacks) {
      const index = callbacks.indexOf(callback);
      if (index > -1) {
        callbacks.splice(index, 1);
      }
    }
  }

  private emit(event: string, data: any) {
    const callbacks = this.listeners.get(event);
    if (callbacks) {
      callbacks.forEach(callback => callback(data));
    }
  }

  // Session management
  async createSession(sessionData: {
    game_mode: string;
    category: string;
    difficulty: string;
    max_players?: number;
    is_private?: boolean;
  }): Promise<{ success: boolean; session_id: string; session: GameSession }> {
    try {
      const token = await this.getAuthToken();
      const response = await fetch(`${API_BASE_URL}/multiplayer/sessions/create`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`,
        },
        body: JSON.stringify(sessionData),
      });

      const result = await response.json();
      
      if (result.success) {
        this.joinSocketRoom(result.session_id);
      }
      
      return result;
    } catch (error) {
      console.error('Failed to create session:', error);
      throw error;
    }
  }

  async joinSession(sessionId: string, username: string): Promise<{ success: boolean; session: GameSession }> {
    try {
      const token = await this.getAuthToken();
      const response = await fetch(`${API_BASE_URL}/multiplayer/sessions/join`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`,
        },
        body: JSON.stringify({
          session_id: sessionId,
          username,
        }),
      });

      const result = await response.json();
      
      if (result.success) {
        this.joinSocketRoom(sessionId);
      }
      
      return result;
    } catch (error) {
      console.error('Failed to join session:', error);
      throw error;
    }
  }

  async leaveSession(): Promise<{ success: boolean }> {
    try {
      const token = await this.getAuthToken();
      const response = await fetch(`${API_BASE_URL}/multiplayer/sessions/leave`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`,
        },
      });

      const result = await response.json();
      
      if (result.success && this.currentSession) {
        this.leaveSocketRoom(this.currentSession.id);
        this.currentSession = null;
      }
      
      return result;
    } catch (error) {
      console.error('Failed to leave session:', error);
      throw error;
    }
  }

  async getCurrentSession(): Promise<{ success: boolean; session: GameSession | null }> {
    try {
      const token = await this.getAuthToken();
      const response = await fetch(`${API_BASE_URL}/multiplayer/sessions/current`, {
        headers: {
          'Authorization': `Bearer ${token}`,
        },
      });

      return await response.json();
    } catch (error) {
      console.error('Failed to get current session:', error);
      return { success: false, session: null };
    }
  }

  async getAvailableSessions(category?: string): Promise<{ success: boolean; sessions: any[] }> {
    try {
      const url = category 
        ? `${API_BASE_URL}/multiplayer/sessions/available?category=${category}`
        : `${API_BASE_URL}/multiplayer/sessions/available`;
      
      const response = await fetch(url);
      return await response.json();
    } catch (error) {
      console.error('Failed to get available sessions:', error);
      return { success: false, sessions: [] };
    }
  }

  async setReadyStatus(sessionId: string, ready: boolean): Promise<{ success: boolean; session: GameSession }> {
    try {
      const token = await this.getAuthToken();
      const response = await fetch(`${API_BASE_URL}/multiplayer/sessions/${sessionId}/ready`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`,
        },
        body: JSON.stringify({ session_id: sessionId, ready }),
      });

      return await response.json();
    } catch (error) {
      console.error('Failed to set ready status:', error);
      throw error;
    }
  }

  async startSession(sessionId: string): Promise<{ success: boolean; session: GameSession }> {
    try {
      const token = await this.getAuthToken();
      const response = await fetch(`${API_BASE_URL}/multiplayer/sessions/${sessionId}/start`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`,
        },
      });

      return await response.json();
    } catch (error) {
      console.error('Failed to start session:', error);
      throw error;
    }
  }

  async submitAnswer(
    sessionId: string,
    questionIndex: number,
    answer: string,
    timeTaken: number
  ): Promise<AnswerResult> {
    try {
      const token = await this.getAuthToken();
      const response = await fetch(`${API_BASE_URL}/multiplayer/sessions/answer`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`,
        },
        body: JSON.stringify({
          session_id: sessionId,
          question_index: questionIndex,
          answer,
          time_taken: timeTaken,
        }),
      });

      return await response.json();
    } catch (error) {
      console.error('Failed to submit answer:', error);
      throw error;
    }
  }

  async nextQuestion(sessionId: string): Promise<{ success: boolean; question?: Question; game_finished?: boolean }> {
    try {
      const token = await this.getAuthToken();
      const response = await fetch(`${API_BASE_URL}/multiplayer/sessions/${sessionId}/next-question`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`,
        },
      });

      return await response.json();
    } catch (error) {
      console.error('Failed to get next question:', error);
      throw error;
    }
  }

  // Socket.IO room management
  private joinSocketRoom(sessionId: string) {
    if (this.socket) {
      this.socket.emit('join_game', { session_id: sessionId });
    }
  }

  private leaveSocketRoom(sessionId: string) {
    if (this.socket) {
      this.socket.emit('leave_game', { session_id: sessionId });
    }
  }

  // Utility methods
  private async getAuthToken(): Promise<string> {
    try {
      return await firebaseService.getIdToken();
    } catch (error) {
      console.warn('Failed to get Firebase token:', error);
      return '';
    }
  }

  getCurrentSessionData(): GameSession | null {
    return this.currentSession;
  }

  isConnected(): boolean {
    return this.socket?.connected || false;
  }

  disconnect() {
    if (this.socket) {
      this.socket.disconnect();
      this.socket = null;
    }
    this.listeners.clear();
  }
}

export const multiplayerService = new MultiplayerService();
