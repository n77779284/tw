import { NextApiRequest } from "next";
import { NextApiResponseServerIo } from "@/types";
import { currentProfilePages } from "@/lib/current-profile-pages";

const BACKEND = process.env.NEXT_PUBLIC_API_URL || "http://localhost:3001";

export default async function handler(
  req: NextApiRequest,
  res: NextApiResponseServerIo
) {
  if (req.method !== "DELETE" && req.method !== "PATCH")
    return res.status(405).json({ message: "Method not allowed" });

  try {
    const profile = await currentProfilePages(req);
    const { serverId, channelId, messageId } = req.query;
    const { content } = req.body || {};
    if (!profile) return res.status(401).json({ message: "Unauthorized" });
    if (!serverId || !channelId || !messageId)
      return res.status(400).json({ message: "Missing params" });
    const token = req.cookies?.backend_token;
    if (!token) return res.status(401).json({ message: "Unauthorized" });

    const url = `${BACKEND}/api/discord/channels/messages/${messageId}`;
    const backendRes = await fetch(url, {
      method: req.method,
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${token}`,
      },
      body: req.method === "PATCH" ? JSON.stringify({ content }) : undefined,
    });
    const json = await backendRes.json();
    if (!backendRes.ok) return res.status(backendRes.status).json(json);
    const message = json.data ?? json;

    const updateKey = `chat:${channelId}:messages:update`;
    res?.socket?.server?.io?.emit(updateKey, message);
    return res.status(200).json(message);
  } catch (error) {
    console.error("[MESSAGE_ID] ERROR:", error);
    return res.status(500).json({ message: "Something went wrong" });
  }
}
