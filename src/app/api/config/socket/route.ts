import { NextRequest, NextResponse } from "next/server";
import { getValidSessionToken, unauthorized, validateSameOrigin } from "@/lib/server-auth";
import { getServerUrl } from "@/lib/server-env";

export async function GET(request: NextRequest) {
  if (!validateSameOrigin(request)) {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }
  const token = getValidSessionToken(request);
  if (!token) return unauthorized();
  return NextResponse.json(
    { socketUrl: getServerUrl("SOCKET_URL"), authToken: token },
    { headers: { "Cache-Control": "no-store, private" } },
  );
}
