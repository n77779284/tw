import { NextRequest, NextResponse } from "next/server";

function isAllowedUrl(url: string): boolean {
  try {
    const u = new URL(url);
    return u.protocol === "https:" || u.protocol === "http:";
  } catch {
    return false;
  }
}

const BROWSER_UA =
  "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36";

/** Proxy media (video) requests to avoid CORS when loading from S3 or backend. */
export async function GET(req: NextRequest) {
  const url = req.nextUrl.searchParams.get("url");
  if (!url || typeof url !== "string") {
    return new NextResponse("Missing url", { status: 400 });
  }
  const decoded = decodeURIComponent(url);
  if (!isAllowedUrl(decoded)) {
    return new NextResponse("Invalid url", { status: 400 });
  }
  try {
    const range = req.headers.get("range") ?? "";
    const res = await fetch(decoded, {
      headers: {
        ...(range && { Range: range }),
        "User-Agent": BROWSER_UA,
        Accept: "*/*",
      },
    });
    if (!res.ok) {
      return new NextResponse(null, { status: res.status });
    }
    const headers = new Headers();
    const contentType = res.headers.get("content-type") || "video/mp4";
    headers.set("Content-Type", contentType);
    const contentLength = res.headers.get("content-length");
    if (contentLength) headers.set("Content-Length", contentLength);
    const acceptRanges = res.headers.get("accept-ranges");
    if (acceptRanges) headers.set("Accept-Ranges", acceptRanges);
    const contentRange = res.headers.get("content-range");
    if (contentRange) headers.set("Content-Range", contentRange);
    headers.set("Cache-Control", "public, max-age=86400");
    return new NextResponse(res.body, {
      status: res.status,
      headers,
    });
  } catch (e) {
    console.error("[proxy-media]", e);
    return new NextResponse(null, { status: 502 });
  }
}
