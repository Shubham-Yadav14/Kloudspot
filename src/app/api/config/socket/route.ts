import { NextRequest, NextResponse } from "next/server";
import { getValidSessionToken, unauthorized, validateSameOrigin } from "@/lib/server-auth";

const SOCKET_URL = process.env.SOCKET_URL || "https://hiring-dev.internal.kloudspot.com";

export async function GET(request: NextRequest) {
  if (!validateSameOrigin(request)) {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }
  const token = getValidSessionToken(request);
  if (!token) return unauthorized();
  return NextResponse.json(
    { socketUrl: SOCKET_URL, authToken: token },
    { headers: { "Cache-Control": "no-store, private" } },
  );
}
