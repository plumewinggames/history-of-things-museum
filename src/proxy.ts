import { NextResponse, type NextRequest } from "next/server";
import { getRequiredPermissionForPath, hasPermission } from "@/lib/auth/permissions";
import { SESSION_COOKIE_NAME, verifySessionToken } from "@/lib/auth/session";

export async function proxy(request: NextRequest) {
  const { pathname, search } = request.nextUrl;
  const requiredPermission = getRequiredPermissionForPath(pathname);

  if (!requiredPermission) {
    return NextResponse.next();
  }

  const token = request.cookies.get(SESSION_COOKIE_NAME)?.value;
  const user = await verifySessionToken(token);

  if (!user) {
    const loginUrl = new URL("/login", request.url);
    loginUrl.searchParams.set("next", `${pathname}${search}`);
    return NextResponse.redirect(loginUrl);
  }

  if (!hasPermission(user.role, requiredPermission)) {
    return NextResponse.redirect(new URL("/forbidden", request.url));
  }

  return NextResponse.next();
}

export const config = {
  matcher: ["/account/:path*", "/contribute/:path*", "/curator/:path*", "/admin/:path*"],
};
