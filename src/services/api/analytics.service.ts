import type {
  AnalyticsRangeRequest,
  DemographicsResponse,
  DwellResponse,
  FootfallResponse,
  OccupancyResponse,
} from "@/types/analytics";
import { handleUnauthorized } from "@/lib/session";

export async function getFootfall(payload: AnalyticsRangeRequest): Promise<FootfallResponse> {
  const response = await fetch("/api/analytics/footfall", {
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
    throw new Error(error.error || "Failed to fetch footfall data");
  }

  return response.json();
}

export async function getDwell(payload: AnalyticsRangeRequest): Promise<DwellResponse> {
  const response = await fetch("/api/analytics/dwell", {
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
    throw new Error(error.error || "Failed to fetch dwell time data");
  }

  return response.json();
}

export async function getOccupancy(payload: AnalyticsRangeRequest): Promise<OccupancyResponse> {
  const response = await fetch("/api/analytics/occupancy", {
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
    throw new Error(error.error || "Failed to fetch occupancy data");
  }

  return response.json();
}

export async function getDemographics(
  payload: AnalyticsRangeRequest,
): Promise<DemographicsResponse> {
  const response = await fetch("/api/analytics/demographics", {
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
    throw new Error(error.error || "Failed to fetch demographics data");
  }

  return response.json();
}
