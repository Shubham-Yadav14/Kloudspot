import { NextRequest, NextResponse } from "next/server";
import { decodeJwtPayload, getValidSessionToken } from "@/lib/server-auth";

export async function GET(request: NextRequest) {
  const token = getValidSessionToken(request);
  if (!token) {
    return NextResponse.json({ authenticated: false }, { status: 401 });
  }

  const payload = decodeJwtPayload(token);
  return NextResponse.json({
    authenticated: true,
    user: {
      email:
        typeof payload?.email === "string"
          ? payload.email
          : typeof payload?.sub === "string"
            ? payload.sub
            : null,
      role: typeof payload?.role === "string" ? payload.role : null,
      exp: typeof payload?.exp === "number" ? payload.exp : null,
    },
  });
}
