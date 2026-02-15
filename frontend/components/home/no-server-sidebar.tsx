import { currentProfile } from "@/lib/current-profile";
import { MainTabs } from "./main-tabs";
import { SidebarFooter } from "@/components/sidebar/sidebar-footer";

export async function NoServerSidebar() {
  const profile = await currentProfile();

  return (
    <div className="flex flex-col h-full text-primary w-full dark:bg-[#2B2D31] bg-[#F2F3F5]">
      <MainTabs />
      <div className="flex-1 min-h-0" />
      <SidebarFooter profile={profile} />
    </div>
  );
}
