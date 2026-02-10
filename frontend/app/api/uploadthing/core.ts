import { createUploadthing, type FileRouter } from "uploadthing/next";
import { cookies } from "next/headers";

const f = createUploadthing();

const getBackend = () => process.env.NEXT_PUBLIC_API_URL || "http://localhost:3001";

const handleAuth = async () => {
  const token = (await cookies()).get("backend_token")?.value;
  if (!token) return { userId: "guest" };
  try {
    const res = await fetch(getBackend() + "/api/discord/profile", {
      headers: { Authorization: `Bearer ${token}` },
    });
    const json = await res.json();
    if (!res.ok) return { userId: "guest" };
    const profile = json.data ?? json;
    return { userId: profile.id ?? profile.userId ?? token };
  } catch {
    return { userId: "guest" };
  }
};

export const ourFileRouter = {
  serverImage: f(
    { image: { maxFileSize: "4MB", maxFileCount: 1 } },
    { awaitServerData: false }
  )
    .middleware(() => handleAuth())
    .onUploadComplete(() => {}),

  messageFile: f(
    ["image", "pdf"],
    { awaitServerData: false }
  )
    .middleware(() => handleAuth())
    .onUploadComplete(() => {}),

  channelImage: f(
    { image: { maxFileSize: "4MB", maxFileCount: 1 } },
    { awaitServerData: false }
  )
    .middleware(() => handleAuth())
    .onUploadComplete(() => {}),

  /** Превью рила (картинка) */
  reelThumbnail: f(
    { image: { maxFileSize: "4MB", maxFileCount: 1 } },
    { awaitServerData: false }
  )
    .middleware(() => handleAuth())
    .onUploadComplete(() => {}),

  /** Видео рила */
  reelVideo: f(
    { video: { maxFileSize: "128MB", maxFileCount: 1 } },
    { awaitServerData: false }
  )
    .middleware(() => handleAuth())
    .onUploadComplete(() => {}),
} satisfies FileRouter;

export type OurFileRouter = typeof ourFileRouter;
