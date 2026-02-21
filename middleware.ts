import { NextResponse } from "next/server";
import type { NextRequest } from "next/server";

// Routes that require authentication (client or admin)
const protectedRoutes = ["/book", "/bookings", "/profile"];

// Routes that require admin role
const adminRoutes = ["/admin"];

export function middleware(request: NextRequest) {
  const { pathname } = request.nextUrl;

  // Check if route requires authentication
  const isProtected = protectedRoutes.some((route) =>
    pathname.startsWith(route)
  );
  const isAdmin = adminRoutes.some((route) => pathname.startsWith(route));

  if (isProtected || isAdmin) {
    // Check for session token in cookie
    const sessionToken = request.cookies.get("djb_session_token")?.value;

    if (!sessionToken) {
      // Redirect to login with return URL
      const loginUrl = new URL("/auth/login", request.url);
      loginUrl.searchParams.set("returnUrl", pathname);
      return NextResponse.redirect(loginUrl);
    }

    // Note: Role-based access (admin check) is handled client-side
    // via the AuthContext since middleware can't query Convex directly.
    // The admin layout/pages check isAdmin from the auth context.
  }

  // Redirect authenticated users away from auth pages
  const isAuthRoute = pathname.startsWith("/auth/");
  if (isAuthRoute) {
    const sessionToken = request.cookies.get("djb_session_token")?.value;
    if (sessionToken) {
      return NextResponse.redirect(new URL("/", request.url));
    }
  }

  return NextResponse.next();
}

export const config = {
  matcher: [
    "/book/:path*",
    "/bookings/:path*",
    "/profile/:path*",
    "/admin/:path*",
    "/auth/:path*",
  ],
};
