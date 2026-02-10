import { NextResponse } from "next/server";
import { cookies } from "next/headers";

const COOKIE_NAME = "backend_token";

/** Returns the backend JWT from cookie for client-side socket auth (e.g. after refresh). */
export async function GET() {
  const cookieStore = await cookies();
  const token = cookieStore.get(COOKIE_NAME)?.value ?? null;
  return NextResponse.json({ token });
}
