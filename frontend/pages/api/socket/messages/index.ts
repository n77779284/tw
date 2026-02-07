import { currentProfilePages } from "@/lib/current-profile-pages";
import { NextApiResponseServerIo } from "@/types";
import { NextApiRequest } from "next";

const BACKEND = process.env.NEXT_PUBLIC_API_URL || "http://localhost:3001";

export default async function handler(
  req: NextApiRequest,
  res: NextApiResponseServerIo
) {
  if (req.method !== "POST")
    return res.status(405).json({ message: "Method not allowed" });

  try {
    const profile = await currentProfilePages(req);
    const { content, fileUrl } = req.body;
    const { serverId, channelId } = req.query;
    if (!profile) return res.status(401).json({ message: "Unauthorized" });
    if (!serverId || !channelId)
      return res.status(400).json({ message: "Server and channel id required" });
    if (!content) return res.status(400).json({ message: "Content is required" });

    const token = req.cookies?.backend_token;
    if (!token) return res.status(401).json({ message: "Unauthorized" });

    const backendRes = await fetch(
      `${BACKEND}/api/discord/channels/${channelId}/messages`,
      {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({ content, fileUrl: fileUrl || null }),
      }
    );
    const json = await backendRes.json();
    if (!backendRes.ok) return res.status(backendRes.status).json(json);
    const message = json.data ?? json;

    const channelKey = `chat:${channelId}:messages`;
    res?.socket?.server?.io?.emit(channelKey, message);
    return res.status(200).json({ message });
  } catch (error) {
    console.error("[MESSAGES_POST_ERROR]", error);
    return res.status(500).json({ message: "Internal server error" });
  }
}
