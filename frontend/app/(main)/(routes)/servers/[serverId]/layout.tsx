import ServerSidebar from "@/components/server/server-sidebar";
import { getServer } from "@/lib/backend-api";
import { redirect } from "next/navigation";
import { cookies } from "next/headers";

interface ServerIdLayoutProps {
  children: React.ReactNode;
  params: { serverId: string };
  // Parallel route slot expected by Next.js (e.g. @sidebar)
  sidebar: React.ReactNode;
}

const ServerIdLayout = async ({
  children,
  params: { serverId },
}: ServerIdLayoutProps) => {
  const token = (await cookies()).get("backend_token")?.value ?? null;
  const server = await getServer(serverId, token);
  if (!server) return redirect("/");
  return (
    <div className="h-full flex">
      <aside
        className="h-full w-0 min-w-0 overflow-hidden shrink-0 md:w-60 md:min-w-60 md:overflow-visible z-20 flex flex-col fixed left-0 md:left-[72px] top-0 bottom-0 bg-[#F2F3F5] dark:bg-[#2B2D31]"
        aria-label="Каналы сервера"
      >
        <ServerSidebar serverId={serverId} />
      </aside>
      <main className="flex-1 min-w-0 h-full pl-0 md:pl-60 flex flex-col text-primary w-full dark:bg-[#2B2D31] bg-[#F2F3F5]">
        {children}
      </main>
    </div>
  );
};

export default ServerIdLayout;
