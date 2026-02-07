import { createUploadthing, type FileRouter } from "uploadthing/next";
import { cookies } from "next/headers";

const f = createUploadthing();

const getBackend = () => process.env.NEXT_PUBLIC_API_URL || "http://localhost:3001";

const handleAuth = async () => {
  const token = (await cookies()).get("backend_token")?.value;
  if (!token) throw new Error("Unauthorized");
  const res = await fetch(getBackend() + "/api/discord/profile", {
    headers: { Authorization: `Bearer ${token}` },
  });
  const json = await res.json();
  if (!res.ok) throw new Error("Unauthorized");
  const profile = json.data ?? json;
  return { userId: profile.id ?? profile.userId ?? token };
};

export const ourFileRouter = {
  serverImage: f({ image: { maxFileSize: "4MB", maxFileCount: 1 } })
    .middleware(() => handleAuth())
    .onUploadComplete(() => {}),

  messageFile: f(["image", "pdf"])
    .middleware(() => handleAuth())
    .onUploadComplete(() => {}),
} satisfies FileRouter;

export type OurFileRouter = typeof ourFileRouter;
