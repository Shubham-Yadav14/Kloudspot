import type { LoginRequest, LoginResponse } from "@/types/auth";
import { ApiError } from "@/lib/errors";
export async function login(payload: LoginRequest): Promise<LoginResponse> {
  const response = await fetch("/api/auth/login", {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
    },
    body: JSON.stringify(payload),
  });

  if (!response.ok) {
    const error = await response.json();
    throw new ApiError(error.error || "Login failed", {
      status: response.status,
      code: response.status === 401 ? "UNAUTHORIZED" : "LOGIN_FAILED",
    });
  }

  const data = await response.json();
  if (!data?.authenticated) {
    throw new Error("Authentication response was invalid.");
  }
  return data;
}
