import type { Site } from "@/types/sites";
import { handleUnauthorized } from "@/lib/session";

export async function getSites(): Promise<Site[]> {
  const response = await fetch("/api/sites");

  if (response.status === 401) {
    handleUnauthorized();
    throw new Error("Unauthorized");
  }

  if (!response.ok) {
    const error = await response.json();
    throw new Error(error.error || "Failed to fetch sites");
  }

  const data = await response.json();
  return Array.isArray(data) ? data : [];
}
