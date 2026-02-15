import { NextResponse } from "next/server";
import { cookies } from "next/headers";

const BACKEND = process.env.NEXT_PUBLIC_API_URL || "http://localhost:3001";
const COOKIE_NAME = "backend_token";

/** Proxy thumbnail upload to backend so the request is same-origin and cookie is sent. */
export async function POST(
  req: Request,
  { params }: { params: Promise<{ username: string }> }
) {
  try {
    const { username } = await params;
    if (!username) {
      return NextResponse.json(
        { error: "Username is required" },
        { status: 400 }
      );
    }

    const cookieStore = await cookies();
    const token = cookieStore.get(COOKIE_NAME)?.value;

    const formData = await req.formData();
    const file = formData.get("thumbnail");
    if (!file || !(file instanceof Blob)) {
      return NextResponse.json(
        { error: "Thumbnail file is required" },
        { status: 400 }
      );
    }

    const backendForm = new FormData();
    backendForm.append("thumbnail", file, "thumb.jpg");

    const headers: HeadersInit = {};
    if (token) headers.Authorization = `Bearer ${token}`;

    const res = await fetch(
      `${BACKEND}/api/twitch-stream/stream/${encodeURIComponent(username)}/thumbnail`,
      {
        method: "POST",
        headers,
        body: backendForm,
      }
    );

    const data = await res.json().catch(() => ({}));
    if (!res.ok) {
      return NextResponse.json(
        data.message || data.error || "Upload failed",
        { status: res.status }
      );
    }
    return NextResponse.json(data.data ?? data);
  } catch (e) {
    console.error("[stream thumbnail upload]", e);
    return NextResponse.json(
      { error: "Internal Server Error" },
      { status: 500 }
    );
  }
}
