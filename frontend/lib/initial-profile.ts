import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { getDiscordProfile } from "@/lib/backend-api";

const BACKEND_TOKEN_COOKIE = "backend_token";

export const initialProfile = async () => {
  const cookieStore = await cookies();
  const token = cookieStore.get(BACKEND_TOKEN_COOKIE)?.value;
  if (!token) redirect("/sign-in");
  const profile = await getDiscordProfile(token);
  return profile;
};
