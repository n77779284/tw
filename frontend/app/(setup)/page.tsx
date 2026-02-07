import InitialModal from "@/components/modals/initial-modal";
import { getServers } from "@/lib/backend-api";
import { initialProfile } from "@/lib/initial-profile";
import { redirect } from "next/navigation";
import { cookies } from "next/headers";

const SetupPage = async () => {
  await initialProfile();
  const token = (await cookies()).get("backend_token")?.value;
  if (!token) return null;
  const servers = await getServers(token);
  const server = Array.isArray(servers) ? servers[0] : null;
  if (server?.id) return redirect(`/servers/${server.id}`);
  return <InitialModal />;
};

export default SetupPage;
