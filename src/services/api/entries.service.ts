import type { EntryExitRequest, EntryExitResponse } from "@/types/entries";
import { handleUnauthorized } from "@/lib/session";

export async function getEntryExit(payload: EntryExitRequest): Promise<EntryExitResponse> {
  const response = await fetch("/api/analytics/entry-exit", {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
    },
    body: JSON.stringify(payload),
  });

  if (response.status === 401) {
    handleUnauthorized();
    throw new Error("Unauthorized");
  }

  if (!response.ok) {
    const error = await response.json();
    throw new Error(error.error || "Failed to fetch entry-exit data");
  }

  return response.json();
}
