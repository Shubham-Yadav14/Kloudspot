export interface SocketConfiguration {
  socketUrl: string;
  authToken: string;
}

export async function getSocketConfiguration(): Promise<SocketConfiguration> {
  const response = await fetch("/api/config/socket", { cache: "no-store" });
  if (!response.ok) {
    throw new Error(`Socket configuration request failed (${response.status})`);
  }

  const data = await response.json();
  if (
    typeof data?.socketUrl !== "string" ||
    !data.socketUrl.trim()
  ) {
    throw new Error("Socket server URL is not configured");
  }
  if (typeof data?.authToken !== "string" || !data.authToken) {
    throw new Error("Socket authentication is unavailable; sign in again");
  }

  let parsedUrl: URL;
  try {
    parsedUrl = new URL(data.socketUrl);
  } catch {
    throw new Error("Socket server URL is invalid");
  }
  if (!["http:", "https:", "ws:", "wss:"].includes(parsedUrl.protocol)) {
    throw new Error("Socket server URL must use HTTP or WebSocket");
  }
  if (parsedUrl.username || parsedUrl.password) {
    throw new Error("Socket server URL must not contain credentials");
  }

  return {
    socketUrl: parsedUrl.toString().replace(/\/$/, ""),
    authToken: data.authToken,
  };
}
