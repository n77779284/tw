import { ChatHeader } from "@/components/chat/chat-header";
import { NoServerSidebar } from "@/components/home/no-server-sidebar";
import Link from "next/link";
import NavigationSidebar from "@/components/navigation/navigation-sidebar";

interface ProfilePageProps {
  params: Promise<{ userId: string }>;
}

export default async function ProfilePage({ params }: ProfilePageProps) {
  const { userId } = await params;
  return (
    <div className="h-full flex">
      <aside
        className="h-full w-0 min-w-0 overflow-hidden shrink-0 md:w-60 md:min-w-60 md:overflow-visible z-20 flex flex-col fixed left-0 md:left-[72px] top-0 bottom-0 bg-[#F2F3F5] dark:bg-[#2B2D31]"
        aria-label="Главное меню"
      >
        <NoServerSidebar />
      </aside>
      <main className="flex-1 min-w-0 h-full pl-0 md:pl-60 flex flex-col text-primary w-full dark:bg-[#2B2D31] bg-[#F2F3F5]">
        <div className="flex flex-col h-full bg-white dark:bg-[#313338]">
          <ChatHeader 
            name="Профиль" 
            type="channel" 
            navigationSidebar={<NavigationSidebar />}
          />
          <div className="flex-1 flex flex-col items-center justify-center gap-4 p-6">
            <p className="text-muted-foreground text-sm">Профиль пользователя (ID: {userId})</p>
            <Link
              href="/"
              className="text-sm text-primary hover:underline"
            >
              ← На главную
            </Link>
          </div>
        </div>
      </main>
    </div>
  );
}
