import { Hash } from "lucide-react";
import { MobileToggle } from "../mobile-toggel";
import { UserAvtar } from "../user-avtar";
import { SocketIndicator } from "../socket-indicator";
import { ChatVideoButton } from "./chat-video-button";

interface ChatHeaderProps {
  name: string;
  serverId?: string;
  type: "channel" | "conversation";
  imageUrl?: string;
  bannerUrl?: string;
}

export const ChatHeader: React.FC<ChatHeaderProps> = ({
  name,
  serverId = "",
  type,
  imageUrl,
  bannerUrl,
}) => {
  return (
    <div className="flex flex-col border-neutral-200 dark:border-neutral-800 border-b-2">
      {type === "channel" && bannerUrl && (
        <div className="w-full h-20 md:h-28 overflow-hidden bg-zinc-200 dark:bg-zinc-800">
          <img
            src={bannerUrl}
            alt=""
            className="w-full h-full object-cover object-center"
          />
        </div>
      )}
      <div className="text-md font-semibold px-3 flex items-center h-12">
        <MobileToggle serverId={serverId} />
        {type === "conversation" && (
          <UserAvtar
            src={imageUrl}
            className="w-5 h-5 text-zinc-500 dark:text-zinc-400 mr-2"
          />
        )}
        {type === "channel" && (
          imageUrl ? (
            <div className="w-6 h-6 rounded-full overflow-hidden mr-2 shrink-0 bg-zinc-300 dark:bg-zinc-600">
              <img src={imageUrl} alt="" className="w-full h-full object-cover" />
            </div>
          ) : (
            <Hash className="h-6 w-6 text-zinc-500 dark:text-zinc-400 mr-2 shrink-0" />
          )
        )}
        <p className="font-semibold text-md text-black dark:text-white truncate">{name}</p>
        <div className="ml-auto flex items-center">
          {type === "conversation" && <ChatVideoButton />}
          {!!serverId && <SocketIndicator />}
        </div>
      </div>
    </div>
  );
};
