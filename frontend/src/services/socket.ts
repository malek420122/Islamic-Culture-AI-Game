import { io, Socket } from "socket.io-client";

const SOCKET_URL =
  process.env.EXPO_PUBLIC_API_URL || "http://192.168.1.124:42733"; // ⚠️ METS TON IP

class SocketService {
  private socket: Socket | null = null;

  connect(token: string) {
    this.socket = io(SOCKET_URL, {
      transports: ["websocket"],
      auth: {
        token: token,
      },
    });

    this.socket.on("connect", () => {
      console.log("✅ Socket connected:", this.socket?.id);
    });

    this.socket.on("disconnect", () => {
      console.log("❌ Socket disconnected");
    });
  }

  disconnect() {
    this.socket?.disconnect();
    this.socket = null;
  }

  joinGameRoom(sessionId: string) {
    this.socket?.emit("join_room", { sessionId });
  }

  leaveGameRoom(sessionId: string) {
    this.socket?.emit("leave_room", { sessionId });
  }

  sendAnswer(sessionId: string, answerId: string, timeSpent: number) {
    this.socket?.emit("send_answer", {
      sessionId,
      answerId,
      timeSpent,
    });
  }

  sendReady(sessionId: string) {
    this.socket?.emit("player_ready", { sessionId });
  }

  onPlayerJoined(handler: Function) {
    this.socket?.on("player_joined", handler);
  }

  onGameUpdate(handler: Function) {
    this.socket?.on("game_update", handler);
  }

  onGameStart(handler: Function) {
    this.socket?.on("game_start", handler);
  }

  onGameEnd(handler: Function) {
    this.socket?.on("game_end", handler);
  }

  onNewQuestion(handler: Function) {
    this.socket?.on("new_question", handler);
  }

  removeAllListeners() {
    this.socket?.removeAllListeners();
  }
}

export default new SocketService();