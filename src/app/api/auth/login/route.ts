import { NextResponse } from "next/server";
import { sanitizeRedirectPath } from "@/lib/auth/permissions";
import {
  createSessionToken,
  SESSION_COOKIE_NAME,
  SESSION_TTL_SECONDS,
} from "@/lib/auth/session";
import { areDemoUsersEnabled, authenticateDemoUser } from "@/lib/auth/users";

export async function POST(request: Request) {
  if (!areDemoUsersEnabled()) {
    return NextResponse.json(
      { error: "Demo accounts are disabled in this environment." },
      { status: 403 }
    );
  }

  let body: { email?: string; password?: string; next?: string };
  try {
    body = (await request.json()) as { email?: string; password?: string; next?: string };
  } catch {
    return NextResponse.json({ error: "Invalid request body." }, { status: 400 });
  }

  const user = authenticateDemoUser(body.email ?? "", body.password ?? "");
  if (!user) {
    return NextResponse.json(
      { error: "Invalid email or password." },
      { status: 401 }
    );
  }

  try {
    const token = await createSessionToken(user);
    const redirectTo = sanitizeRedirectPath(body.next, "/account");
    const response = NextResponse.json({ user, redirectTo });
    const isHttps =
      request.url.startsWith("https://") ||
      request.headers.get("x-forwarded-proto") === "https";
    response.cookies.set(SESSION_COOKIE_NAME, token, {
      httpOnly: true,
      sameSite: "lax",
      secure: isHttps,
      path: "/",
      maxAge: SESSION_TTL_SECONDS,
    });
    return response;
  } catch (err) {
    return NextResponse.json(
      { error: err instanceof Error ? err.message : "Failed to create session." },
      { status: 500 }
    );
  }
}
