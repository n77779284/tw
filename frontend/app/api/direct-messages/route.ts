import { currentProfile } from "@/lib/current-profile";
import { NextResponse } from "next/server";
import { cookies } from "next/headers";

const BACKEND = process.env.NEXT_PUBLIC_API_URL || "http://localhost:3001";

export async function GET(req: Request) {
  try {
    const profile = await currentProfile();
    const { searchParams } = new URL(req.url);
    const cursor = searchParams.get("cursor");
    const conversationId = searchParams.get("conversationId");
    if (!profile) return new NextResponse("Unauthorized", { status: 401 });
    if (!conversationId) return new NextResponse("Missing conversationId", { status: 400 });
    const token = (await cookies()).get("backend_token")?.value;
    if (!token) return new NextResponse("Unauthorized", { status: 401 });
    const url = new URL(BACKEND + "/api/discord/direct-messages");
    url.searchParams.set("conversationId", conversationId);
    if (cursor) url.searchParams.set("cursor", cursor);
    url.searchParams.set("limit", "10");
    const res = await fetch(url.toString(), {
      headers: { Authorization: `Bearer ${token}` },
    });
    const data = await res.json();
    if (!res.ok) return new NextResponse(data.message || "Error", { status: res.status });
    return NextResponse.json(data.data || data);
  } catch (e) {
    console.error("[DIRECTMESSAGES_GET_ERROR]", e);
    return new NextResponse("Internal Error", { status: 500 });
  }
}
