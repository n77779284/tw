import { currentProfile } from "@/lib/current-profile";
import { NextResponse } from "next/server";
import { cookies } from "next/headers";

const BACKEND = process.env.NEXT_PUBLIC_API_URL || "http://localhost:3001";

async function proxy(
  method: string,
  serverId: string,
  token: string,
  body?: unknown
) {
  const url = BACKEND + "/api/discord/servers/" + serverId;
  const res = await fetch(url, {
    method,
    headers: { "Content-Type": "application/json", Authorization: `Bearer ${token}` },
    ...(body !== undefined ? { body: JSON.stringify(body) } : {}),
  });
  const data = await res.json();
  if (!res.ok) return { ok: false, status: res.status, data };
  return { ok: true, data: data.data ?? data };
}

export async function DELETE(
  _req: Request,
  { params }: { params: Promise<{ serverId: string }> }
) {
  try {
    const profile = await currentProfile();
    if (!profile) return new NextResponse("Unauthorized", { status: 401 });
    const token = (await cookies()).get("backend_token")?.value;
    if (!token) return new NextResponse("Unauthorized", { status: 401 });
    const { serverId } = await params;
    const result = await proxy("DELETE", serverId, token);
    if (!result.ok) return new NextResponse(result.data?.message, { status: result.status });
    return NextResponse.json(result.data ?? {});
  } catch (e) {
    console.error("[SERVER_DELETE]", e);
    return new NextResponse("Internal Server Error", { status: 500 });
  }
}

export async function PATCH(
  req: Request,
  { params }: { params: Promise<{ serverId: string }> }
) {
  try {
    const profile = await currentProfile();
    if (!profile) return new NextResponse("Unauthorized", { status: 401 });
    const token = (await cookies()).get("backend_token")?.value;
    if (!token) return new NextResponse("Unauthorized", { status: 401 });
    const { serverId } = await params;
    const body = await req.json();
    const result = await proxy("PATCH", serverId, token, body);
    if (!result.ok) return new NextResponse(result.data?.message, { status: result.status });
    return NextResponse.json(result.data ?? {});
  } catch (e) {
    console.error("[SERVER_PATCH]", e);
    return new NextResponse("Internal Server Error", { status: 500 });
  }
}
