import { NextResponse, type NextRequest } from "next/server";

/**
 * Pages that need an account. This is only a quick cookie check, so visitors are sent to
 * /login before the page renders; the pages and server actions still check the real session.
 */
export const config = {
  matcher: ["/write/:path*", "/account/:path*", "/dashboard/:path*", "/editor/:path*", "/admin/:path*", "/notifications"],
};

const SESSION_COOKIES = ["authjs.session-token", "__Secure-authjs.session-token"];

export default function proxy(req: NextRequest) {
  if (SESSION_COOKIES.some((name) => req.cookies.has(name))) return NextResponse.next();
  const login = new URL("/login", req.url);
  login.searchParams.set("callbackUrl", req.nextUrl.pathname + req.nextUrl.search);
  return NextResponse.redirect(login);
}
