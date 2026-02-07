import { getDiscordProfile } from "@/lib/backend-api";
import { NextApiRequest } from "next";

const BACKEND_TOKEN_COOKIE = "backend_token";

export const currentProfilePages = async (req: NextApiRequest) => {
  const token = req.cookies?.[BACKEND_TOKEN_COOKIE];
  if (!token) return null;
  try {
    return await getDiscordProfile(token);
  } catch {
    return null;
  }
};
