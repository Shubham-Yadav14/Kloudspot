import { NextRequest, NextResponse } from "next/server";
import { getValidSessionToken, unauthorized, validateSameOrigin } from "@/lib/server-auth";

const API_BASE_URL = process.env.API_BASE_URL || "https://hiring-dev.internal.kloudspot.com";

export async function POST(request: NextRequest) {
  try {
    if (!validateSameOrigin(request)) {
      return NextResponse.json({ error: "Forbidden" }, { status: 403 });
    }
    const token = getValidSessionToken(request);
    if (!token) return unauthorized();

    const body = await request.json();
    const response = await fetch(`${API_BASE_URL}/api/analytics/demographics`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${token}`,
      },
      body: JSON.stringify(body),
    });

    const data = await response.json();

    if (!response.ok) {
      return NextResponse.json(data, { status: response.status });
    }

    return NextResponse.json(data);
  } catch (error) {
    return NextResponse.json(
      { error: "Failed to fetch demographics data" },
      { status: 500 },
    );
  }
}
