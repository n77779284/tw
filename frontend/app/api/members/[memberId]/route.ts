import { currentProfile } from "@/lib/current-profile";
import { NextResponse } from "next/server";
import { cookies } from "next/headers";

const BACKEND = process.env.NEXT_PUBLIC_API_URL || "http://localhost:3001";

export async function PATCH(
  req: Request,
  { params }: { params: Promise<{ memberId: string }> }
) {
  try {
    const profile = await currentProfile();
    if (!profile) return new NextResponse("Unauthorized", { status: 401 });
    const token = (await cookies()).get("backend_token")?.value;
    if (!token) return new NextResponse("Unauthorized", { status: 401 });
    const { memberId } = await params;
    const body = await req.json();
    const res = await fetch(BACKEND + "/api/discord/members/" + memberId, {
      method: "PATCH",
      headers: { "Content-Type": "application/json", Authorization: `Bearer ${token}` },
      body: JSON.stringify(body),
    });
    const data = await res.json();
    if (!res.ok) return new NextResponse(data.message, { status: res.status });
    return NextResponse.json(data.data ?? data);
  } catch (e) {
    console.error("[MEMBER_PATCH]", e);
    return new NextResponse("Internal Server Error", { status: 500 });
  }
}
