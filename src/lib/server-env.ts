type ServerUrlVariable = "API_BASE_URL" | "SOCKET_URL";

export function getServerUrl(name: ServerUrlVariable): string {
  const value = process.env[name]?.trim();
  if (!value) {
    throw new Error(`${name} is not configured`);
  }
  return value.replace(/\/+$/, "");
}
