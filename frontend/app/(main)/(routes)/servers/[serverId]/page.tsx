import { currentProfile } from "@/lib/current-profile";
import { getServer } from "@/lib/backend-api";
import { redirect } from "next/navigation";
import { cookies } from "next/headers";

interface ServerIdPageProps {
  params: { serverId: string };
}

const ServerIdPage: React.FC<ServerIdPageProps> = async ({ params: { serverId } }) => {
  const profile = await currentProfile();
  if (!profile) return redirect("/sign-in");
  const token = (await cookies()).get("backend_token")?.value;
  if (!token) return redirect("/sign-in");
  const server = await getServer(serverId, token);
  const channels = server?.channels ?? [];
  const general = channels.find((c: { name: string }) => c.name === "general") ?? channels[0];
  if (general?.id) return redirect(`/servers/${serverId}/channels/${general.id}`);
  return null;
};

export default ServerIdPage;
