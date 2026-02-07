import { currentProfile } from "@/lib/current-profile";
import { getServers } from "@/lib/backend-api";
import { redirect } from "next/navigation";
import React from "react";
import { NavigationAction } from "./navigation-action";
import { Separator } from "@/components/ui/separator";
import { ScrollArea } from "@/components/ui/scroll-area";
import { NavigationItem } from "./navigation-item";
import { ModeToggle } from "../mode-toggle";
import { UserButton } from "@/components/navigation/user-button";
import { cookies } from "next/headers";

const NavigationSidebar = async () => {
  const profile = await currentProfile();
  if (!profile) return redirect("/");
  const token = (await cookies()).get("backend_token")?.value;
  if (!token) return redirect("/");
  const servers = await getServers(token);
  const serverList = Array.isArray(servers) ? servers : [];

  return (
    <div className="space-y-4 flex flex-col items-center h-full text-primary w-full dark:bg-[#1E1F22] bg-[#E3E5E8] py-3">
      <NavigationAction />
      <Separator className="h-[2px] bg-zinc-300 dark:bg-zinc-700 rounded-md w-10 mx-auto" />
      <ScrollArea className="flex-1 w-full">
        {serverList.map((server: { id: string; imageUrl: string; name: string }) => (
          <div key={server.id} className="mb-4">
            <NavigationItem
              id={server.id}
              imageUrl={server.imageUrl}
              name={server.name}
            />
          </div>
        ))}
      </ScrollArea>

      <div className="pb-3 mt-auto flex items-center flex-col gap-y-4">
        <ModeToggle />
        <UserButton name={profile.name} imageUrl={profile.imageUrl} />
      </div>
    </div>
  );
};

export default NavigationSidebar;
