import Link from "next/link";
import type { Server } from "@/types";
import { RateIcon, DifficultyIcon, ServerTypeIcon } from "./server-card-icons";

interface ServerCardProps {
  server: Server;
}

export function ServerCard({ server }: ServerCardProps) {
  return (
    <Link
      href={`/servers/${server.id}`}
      className="rounded-lg bg-[#F2F3F5] dark:bg-[#2B2D31] text-primary shadow-sm overflow-hidden hover:opacity-90 transition-opacity focus:outline-none focus:ring-2 focus:ring-ring"
    >
      <div className="aspect-video bg-muted flex items-center justify-center">
        {server.bannerUrl ? (
          <img
            src={server.bannerUrl}
            alt="banner"
            className="w-full h-full object-cover"
          />
        ) : (
          <span className="text-4xl text-muted-foreground">
            {server.name.slice(0, 1).toUpperCase()}
          </span>
        )}
      </div>
      <div className="pt-8 pb-4 p-5 relative flex flex-col gap-4 dark:text-[#d1d1d1] text-[#000000]">
        <div className="absolute top-[-30px] left-[15px] p-1 bg-[#F2F3F5] dark:bg-[#2B2D31] rounded-[15px]">
          <img
            src={server.imageUrl}
            alt="icon"
            className="w-10 h-10 object-cover"
          />
        </div>
        <div className="flex items-center justify-between gap-2">
          <div className="font-medium">{server.name}</div>
          <div className="flex items-center gap-3">
            <RateIcon />
            <DifficultyIcon />
            <ServerTypeIcon />
          </div>
        </div>
        <div className="text-sm">description</div>
        <div className="flex items-center justify-between">
          <div className="text-xs">High Five</div>
          <div className="text-xs">27.02.26</div>
        </div>
      </div>
    </Link>
  );
}
