import { io, Socket } from 'socket.io-client';

const SOCKET_URL = process.env.EXPO_PUBLIC_API_URL || 'http://localhost:3000';

type GameEventHandler = (data: unknown) => void;

interface SocketService {
  socket: Socket | null;
  connect: (token: string) => void;
  disconnect: () => void;
  joinGameRoom: (sessionId: string) => void;
  leaveGameRoom: (sessionId: string) => void;
  sendAnswer: (sessionId: string, answerId: string, timeSpent: number) => void;
  sendReady: (sessionId: string) => void;
  onPlayerJoined: (handler: GameEventHandler) => void;
  onGameUpdate: (handler: GameEventHandler) => void;
  onGameStart: (handler: GameEventHandler) => void;
  onGameEnd: (handler: GameEventHandler) => void;
  onNewQuestion: (handler: GameEventHandler) => void;
  removeAllListeners: () => void;
}

const socketService: SocketService = {
  socket: null,

  connect(token: string): void {
    this.socket = io(SOCKET_URL, {
      auth: { token },
      transports: ['websocket'],
      autoConnect: true,
    });

    this.socket.on('connect', () => {
      console.log('Socket connected:', this.socket?.id);
    });

    this.socket.on('disconnect', (reason: string) => {
      console.log('Socket disconnected:', reason);
    });

    this.socket.on('connect_error', (error: Error) => {
      console.error('Socket connection error:', error.message);
    });
  },

  disconnect(): void {
    if (this.socket) {
      this.socket.disconnect();
      this.socket = null;
    }
  },

  joinGameRoom(sessionId: string): void {
    this.socket?.emit('join_game', { sessionId });
  },

  leaveGameRoom(sessionId: string): void {
    this.socket?.emit('leave_game', { sessionId });
  },

  sendAnswer(sessionId: string, answerId: string, timeSpent: number): void {
    this.socket?.emit('submit_answer', { sessionId, answerId, timeSpent });
  },

  sendReady(sessionId: string): void {
    this.socket?.emit('player_ready', { sessionId });
  },

  onPlayerJoined(handler: GameEventHandler): void {
    this.socket?.on('player_joined', handler);
  },

  onGameUpdate(handler: GameEventHandler): void {
    this.socket?.on('game_update', handler);
  },

  onGameStart(handler: GameEventHandler): void {
    this.socket?.on('game_start', handler);
  },

  onGameEnd(handler: GameEventHandler): void {
    this.socket?.on('game_end', handler);
  },

  onNewQuestion(handler: GameEventHandler): void {
    this.socket?.on('new_question', handler);
  },

  removeAllListeners(): void {
    this.socket?.removeAllListeners();
  },
};

export default socketService;
