import { auth } from "@/lib/auth"

export default auth((req) => {
  if (process.env.NODE_ENV === "development") return;

  const isLoggedIn = !!req.auth;
  const isAppRoute = req.nextUrl.pathname.startsWith('/dashboard') || req.nextUrl.pathname.startsWith('/editor') || req.nextUrl.pathname.startsWith('/settings');

  if (isAppRoute && !isLoggedIn) {
    return Response.redirect(new URL('/login', req.nextUrl));
  }
})

export const config = {
  matcher: ["/((?!api|_next/static|_next/image|favicon.ico).*)"],
}
