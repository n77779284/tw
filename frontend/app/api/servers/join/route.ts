import { NextResponse } from "next/server";
import { cookies } from "next/headers";

const BACKEND = process.env.NEXT_PUBLIC_API_URL || "http://localhost:3001";

export async function POST(req: Request) {
  try {
    const token = (await cookies()).get("backend_token")?.value;
    if (!token) return new NextResponse("Unauthorized", { status: 401 });
    const body = await req.json();
    const inviteCode = body?.inviteCode;
    if (!inviteCode || typeof inviteCode !== "string") {
      return new NextResponse("inviteCode required", { status: 400 });
    }
    const res = await fetch(BACKEND + "/api/discord/servers/invite", {
      method: "POST",
      headers: { "Content-Type": "application/json", Authorization: `Bearer ${token}` },
      body: JSON.stringify({ inviteCode }),
    });
    const data = await res.json();
    if (!res.ok) return new NextResponse(data.message || "Join failed", { status: res.status });
    return NextResponse.json(data.data ?? data);
  } catch (e) {
    console.error("[SERVERS_JOIN]", e);
    return new NextResponse("Internal Server Error", { status: 500 });
  }
}
