import { currentProfile } from "@/lib/current-profile";
import { NextResponse } from "next/server";
import { cookies } from "next/headers";

const BACKEND = process.env.NEXT_PUBLIC_API_URL || "http://localhost:3001";

export async function PATCH(
  req: Request,
  { params }: { params: Promise<{ channelId: string }> }
) {
  try {
    const profile = await currentProfile();
    if (!profile) return new NextResponse("Unauthorized", { status: 401 });
    const token = (await cookies()).get("backend_token")?.value;
    if (!token) return new NextResponse("Unauthorized", { status: 401 });
    const { channelId } = await params;
    const body = await req.json();
    const res = await fetch(BACKEND + "/api/discord/channels/" + channelId, {
      method: "PATCH",
      headers: { "Content-Type": "application/json", Authorization: `Bearer ${token}` },
      body: JSON.stringify(body),
    });
    const data = await res.json();
    if (!res.ok) return new NextResponse(data.message, { status: res.status });
    return NextResponse.json(data.data ?? data);
  } catch (e) {
    console.error("[CHANNEL_PATCH]", e);
    return new NextResponse("Internal Server Error", { status: 500 });
  }
}

export async function DELETE(
  _req: Request,
  { params }: { params: Promise<{ channelId: string }> }
) {
  try {
    const profile = await currentProfile();
    if (!profile) return new NextResponse("Unauthorized", { status: 401 });
    const token = (await cookies()).get("backend_token")?.value;
    if (!token) return new NextResponse("Unauthorized", { status: 401 });
    const { channelId } = await params;
    const res = await fetch(BACKEND + "/api/discord/channels/" + channelId, {
      method: "DELETE",
      headers: { Authorization: `Bearer ${token}` },
    });
    const data = await res.json();
    if (!res.ok) return new NextResponse(data.message, { status: res.status });
    return NextResponse.json(data.data ?? {});
  } catch (e) {
    console.error("[CHANNEL_DELETE]", e);
    return new NextResponse("Internal Server Error", { status: 500 });
  }
}
