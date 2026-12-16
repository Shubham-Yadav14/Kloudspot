import { NextRequest, NextResponse } from "next/server";
import { decodeJwtPayload, validateSameOrigin } from "@/lib/server-auth";

const API_BASE_URL = process.env.API_BASE_URL || "https://hiring-dev.internal.kloudspot.com";

export async function POST(request: NextRequest) {
  try {
    if (!validateSameOrigin(request)) {
      return NextResponse.json({ error: "Forbidden" }, { status: 403 });
    }

    const body = await request.json();
    if (
      !body ||
      typeof body.email !== "string" ||
      typeof body.password !== "string" ||
      body.email.trim().length === 0 ||
      body.password.length === 0
    ) {
      return NextResponse.json(
        { error: "Email and password are required" },
        { status: 400 },
      );
    }

    const response = await fetch(`${API_BASE_URL}/api/auth/login`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Accept: "application/json",
      },
      body: JSON.stringify({
        email: body.email.trim(),
        password: body.password,
      }),
      cache: "no-store",
    });

    const data = await response.json().catch(() => null);

    if (!response.ok) {
      return NextResponse.json(
        { error: data?.error || data?.message || "Login failed" },
        { status: response.status },
      );
    }

    const token =
      typeof data?.token === "string"
        ? data.token
        : typeof data?.accessToken === "string"
          ? data.accessToken
          : null;
    if (!token) {
      return NextResponse.json(
        { error: "Authentication server did not return a token" },
        { status: 502 },
      );
    }

    const payload = decodeJwtPayload(token);
    const maxAge = 7 * 24 * 60 * 60;
    const responseBody = NextResponse.json({
      authenticated: true,
      user: {
        email:
          typeof payload?.email === "string"
            ? payload.email
            : typeof payload?.sub === "string"
              ? payload.sub
              : body.email.trim(),
        role: typeof payload?.role === "string" ? payload.role : null,
        exp: typeof payload?.exp === "number" ? payload.exp : null,
      },
    });
    responseBody.cookies.set("auth_token", token, {
      httpOnly: true,
      secure: process.env.NODE_ENV === "production",
      sameSite: "strict",
      path: "/",
      maxAge,
    });
    return responseBody;
  } catch (error) {
    return NextResponse.json(
      { error: "Failed to connect to authentication server" },
      { status: 500 },
    );
  }
}
