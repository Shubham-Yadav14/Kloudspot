export async function clearSession(): Promise<void> {
  try {
    await fetch("/api/auth/logout", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
    });
  } catch {
    // The browser will also lose access at the next request if the cookie is rejected.
  }
}

export function handleUnauthorized(): void {
  void clearSession();
  if (typeof window !== "undefined") {
    window.location.href = "/login";
  }
}
