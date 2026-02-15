import { currentProfile } from "@/lib/current-profile";
import { getServers } from "@/lib/backend-api";
import type { Server } from "@/types";
import React from "react";
import { NavigationAction } from "./navigation-action";
import { Separator } from "@/components/ui/separator";
import { ScrollArea } from "@/components/ui/scroll-area";
import { NavigationItem } from "./navigation-item";
import { cookies } from "next/headers";
import Link from "next/link";

const NavigationSidebar = async () => {
  const profile = await currentProfile();
  const token = (await cookies()).get("backend_token")?.value ?? null;
  let servers: Server[] = [];
  if (token) {
    try {
      servers = (await getServers(token)) ?? [];
    } catch (error) {
      // Пользователь не авторизован или ошибка - просто пустой список
      servers = [];
    }
  }
  const serverList = Array.isArray(servers) ? servers : [];

  return (
    <div className="space-y-4 flex flex-col items-center h-full text-primary w-full dark:bg-[#1E1F22] bg-[#E3E5E8] py-3 min-w-[72px]">
      <Link href="/" className="h-[48px] w-[48px] rounded-[24px] bg-primary/10" />
      <Separator className="h-[2px] bg-zinc-300 dark:bg-zinc-700 rounded-md w-10 mx-auto" />
      <ScrollArea className="flex-1 w-full">
        {serverList.map(
          (server: Server) => (
            <div key={server.id} className="mb-4">
              <NavigationItem
                id={server.id}
                imageUrl={server.imageUrl}
                name={server.name}
              />
            </div>
          )
        )}
      </ScrollArea>
      <NavigationAction />
    </div>
  );
};

export default NavigationSidebar;
