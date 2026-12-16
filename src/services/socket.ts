import { io, type Socket } from "socket.io-client";
import { getSocketConfiguration } from "@/lib/env";

let socket: Socket | null = null;

export function getSocket(): Socket | null {
  return socket;
}

export async function connectSocket(): Promise<Socket> {
  if (socket) {
    return socket;
  }

  const { socketUrl, authToken } = await getSocketConfiguration();

  socket = io(socketUrl, {
    path: "/socket.io",
    transports: ["websocket", "polling"],
    autoConnect: false,
    reconnection: true,
    reconnectionAttempts: Infinity,
    reconnectionDelay: 1000,
    reconnectionDelayMax: 8000,
    auth: { token: authToken },
  });

  return socket;
}

export function disconnectSocket(): void {
  if (!socket) {
    return;
  }
  socket.removeAllListeners();
  socket.disconnect();
  socket = null;
}
