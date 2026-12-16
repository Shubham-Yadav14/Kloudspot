export class ApiError extends Error {
  readonly status?: number;
  readonly code: string;

  constructor(message: string, options?: { status?: number; code?: string }) {
    super(message);
    this.name = "ApiError";
    this.status = options?.status;
    this.code = options?.code ?? "UNKNOWN";
  }
}

function readErrorMessage(data: unknown): string | null {
  if (!data || typeof data !== "object") {
    return null;
  }
  const record = data as Record<string, unknown>;
  const candidates = [record.errorMessage, record.message, record.error];
  for (const candidate of candidates) {
    if (typeof candidate === "string" && candidate.trim()) {
      return candidate.trim();
    }
  }
  return null;
}

function readErrorMetadata(error: unknown): { status?: number; data?: unknown } {
  if (!error || typeof error !== "object") return {};
  const record = error as Record<string, unknown>;
  return {
    status: typeof record.status === "number" ? record.status : undefined,
    data: record.data,
  };
}

export function toUserFacingError(error: unknown): ApiError {
  if (error instanceof ApiError) {
    return error;
  }

  if (error instanceof Error) {
    const metadata = readErrorMetadata(error);
    const status = metadata.status;
    const backendMessage = readErrorMessage(metadata.data);

    if (status === 400) {
      return new ApiError(backendMessage ?? "The request could not be processed.", {
        status,
        code: "BAD_REQUEST",
      });
    }
    if (status === 401) {
      return new ApiError("Your session has expired. Please sign in again.", {
        status,
        code: "UNAUTHORIZED",
      });
    }
    if (status === 403) {
      return new ApiError("You do not have permission to view this data.", {
        status,
        code: "FORBIDDEN",
      });
    }
    if (status === 404) {
      return new ApiError("The requested resource was not found.", {
        status,
        code: "NOT_FOUND",
      });
    }
    if (status === 409) {
      return new ApiError(backendMessage ?? "The request could not be completed.", {
        status,
        code: "CONFLICT",
      });
    }
    if (status === 500 || status === 502 || status === 503) {
      return new ApiError("The analytics service is temporarily unavailable. Please try again.", {
        status,
        code: "SERVER",
      });
    }
  }

  return new ApiError("Something went wrong while loading data. Please try again.", {
    code: "UNKNOWN",
  });
}

export function loginErrorMessage(error: unknown): string {
  if (error instanceof Error) {
    const metadata = readErrorMetadata(error);
    const status = metadata.status;
    if (status === 401) {
      return "Invalid email or password.";
    }
    if (error.message === "Failed to fetch") {
      return "Unable to reach the authentication service. Check your connection and try again.";
    }
  }
  return "Unable to sign in right now. Please try again.";
}
