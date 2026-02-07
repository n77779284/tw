import ServerSidebar from "@/components/server/server-sidebar";
import { currentProfile } from "@/lib/current-profile";
import { getServer } from "@/lib/backend-api";
import { redirect } from "next/navigation";
import { cookies } from "next/headers";

interface ServerIdLayoutProps {
  children: React.ReactNode;
  params: { serverId: string };
}

const ServerIdLayout: React.FC<ServerIdLayoutProps> = async ({ children, params: { serverId } }) => {
  const profile = await currentProfile();
  if (!profile) return redirect("/sign-in");
  const token = (await cookies()).get("backend_token")?.value;
  if (!token) return redirect("/sign-in");
  const server = await getServer(serverId, token);
  if (!server) return redirect("/");
  return (
    <div className="h-full">
      <div className="hidden md:flex h-full w-60 z-20 flex-col fixed inset-y-0">
        <ServerSidebar serverId={serverId} />
      </div>
      <main className="h-full md:pl-60">{children}</main>
    </div>
  );
};

export default ServerIdLayout;
