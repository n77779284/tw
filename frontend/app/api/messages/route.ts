import { NextResponse } from "next/server";
import { cookies } from "next/headers";

const BACKEND = process.env.NEXT_PUBLIC_API_URL || "http://localhost:3001";

export async function GET(req: Request) {
  try {
    const { searchParams } = new URL(req.url);
    const cursor = searchParams.get("cursor");
    const channelId = searchParams.get("channelId");
    if (!channelId) return new NextResponse("Missing channelId", { status: 400 });
    const token = (await cookies()).get("backend_token")?.value ?? null;
    const url = new URL(BACKEND + "/api/discord/channels/" + channelId + "/messages");
    if (cursor) url.searchParams.set("cursor", cursor);
    url.searchParams.set("limit", "10");
    const headers: HeadersInit = { "Content-Type": "application/json" };
    if (token) (headers as Record<string, string>)["Authorization"] = `Bearer ${token}`;
    const res = await fetch(url.toString(), { headers });
    const data = await res.json();
    if (!res.ok) return new NextResponse(data.message || "Error", { status: res.status });
    const payload = data.data ?? data;
    const items = payload?.items ?? payload;
    const nextCursor = payload?.nextCursor;
    return NextResponse.json(Array.isArray(items) ? { items, nextCursor } : payload);
  } catch (e) {
    console.error("[MESSAGES_GET_ERROR]", e);
    return new NextResponse("Internal Error", { status: 500 });
  }
}
