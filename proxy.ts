
import { NextRequest, NextResponse } from "next/server";
import { jwtVerify } from "jose";

const COOKIE_NAME = "datheon_session";

export async function proxy(request: NextRequest) {
  const token = request.cookies.get(COOKIE_NAME)?.value;
  const secret = process.env.SESSION_JWT_SECRET;

  if (!token) {
    return NextResponse.redirect(
      new URL("/?auth=required", request.url)
    );
  }

  if (!secret || secret.length < 32) {
    return NextResponse.json(
      { error: "Server authentication configuration error" },
      { status: 500 }
    );
  }

  try {
    const { payload } = await jwtVerify(
      token,
      new TextEncoder().encode(secret),
      { algorithms: ["HS256"] }
    );

    if (typeof payload.sub !== "string") {
      throw new Error("Invalid session subject");
    }

    return NextResponse.next();
  } catch {
    const response = NextResponse.redirect(
      new URL("/?auth=expired", request.url)
    );

    response.cookies.delete(COOKIE_NAME);
    return response;
  }
}

export const config = {
  matcher: ["/dashboard/:path*"],
};
