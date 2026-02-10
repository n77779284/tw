import { currentProfile } from "@/lib/current-profile";
import { NextResponse } from "next/server";
import { cookies } from "next/headers";

const BACKEND = process.env.NEXT_PUBLIC_API_URL || "http://localhost:3001";

export async function POST(req: Request) {
  try {
    const profile = await currentProfile();
    if (!profile) return new NextResponse("Unauthorized", { status: 401 });
    const token = (await cookies()).get("backend_token")?.value;
    if (!token) return new NextResponse("Unauthorized", { status: 401 });
    const { searchParams } = new URL(req.url);
    const serverId = searchParams.get("serverId");
    if (!serverId) return new NextResponse("Server Id missing", { status: 400 });
    const body = await req.json();
    if (!body.name) return new NextResponse("Name missing", { status: 400 });
    if (body.name === "general") return new NextResponse("Name cannot be general", { status: 400 });
    const res = await fetch(BACKEND + "/api/discord/servers/" + serverId + "/channels", {
      method: "POST",
      headers: { "Content-Type": "application/json", Authorization: `Bearer ${token}` },
      body: JSON.stringify({
        name: body.name,
        type: body.type || "TEXT",
        imageUrl: body.imageUrl,
        bannerUrl: body.bannerUrl,
      }),
    });
    const data = await res.json();
    if (!res.ok) return new NextResponse(data.message, { status: res.status });
    return NextResponse.json(data.data ?? data);
  } catch (e) {
    console.error("[CHANNELS_POST]", e);
    return new NextResponse("Internal Server Error", { status: 500 });
  }
}
