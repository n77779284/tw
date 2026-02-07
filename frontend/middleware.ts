import { NextResponse } from "next/server";
import type { NextRequest } from "next/server";

const PUBLIC_PATHS = ["/sign-in", "/sign-up", "/api/auth/set-token", "/api/uploadthing", "/api/socket/io"];

export function middleware(req: NextRequest) {
  const token = req.cookies.get("backend_token")?.value;
  const isPublic = PUBLIC_PATHS.some((p) => req.nextUrl.pathname.startsWith(p));

  if (isPublic) return NextResponse.next();
  if (!token && req.nextUrl.pathname.startsWith("/api/") && !req.nextUrl.pathname.startsWith("/api/uploadthing") && !req.nextUrl.pathname.startsWith("/api/socket")) {
    return NextResponse.next(); // API routes check token themselves
  }
  if (!token) {
    const signIn = new URL("/sign-in", req.url);
    signIn.searchParams.set("redirect", req.nextUrl.pathname);
    return NextResponse.redirect(signIn);
  }
  return NextResponse.next();
}

export const config = {
  matcher: ["/((?!.+\\.[\\w]+$|_next).*)", "/", "/(api|trpc)(.*)"],
};
