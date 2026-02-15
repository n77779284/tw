import { ChatHeader } from "@/components/chat/chat-header";
import { ChatInput } from "@/components/chat/chat-input";
import { ChatMessages } from "@/components/chat/chat-messages";
import { MediaRoom } from "@/components/media-room";
import { ServerJoinBar } from "@/components/server/server-join-bar";
import { currentProfile } from "@/lib/current-profile";
import { getServer } from "@/lib/backend-api";
import { redirect } from "next/navigation";
import { cookies } from "next/headers";
import NavigationSidebar from "@/components/navigation/navigation-sidebar";
import ServerSidebar from "@/components/server/server-sidebar";

// Снижает вероятность "failed to pipe response" при быстрой навигации (известный баг Next.js)
export const dynamic = "force-dynamic";

interface ChannelIdProps {
  params: { serverId: string; channelId: string };
}

const ChannelId: React.FC<ChannelIdProps> = async ({
  params: { serverId, channelId },
}) => {
  const profile = await currentProfile();
  const token = (await cookies()).get("backend_token")?.value ?? null;
  const server = await getServer(serverId, token);
  const channel = server?.channels?.find((c: { id: string }) => c.id === channelId);
  const member = profile ? server?.members?.find((m: { profileId: string }) => m.profileId === profile.id) : undefined;
  if (!server || !channel) return redirect("/");

  return (
    <div className="bg-white dark:bg-[#313338] flex flex-col h-full min-h-0">
      <ChatHeader
        name={channel.name}
        serverId={channel.serverId || serverId}
        type="channel"
        imageUrl={channel.imageUrl}
        bannerUrl={channel.bannerUrl}
        navigationSidebar={<NavigationSidebar />}
        serverSidebar={<ServerSidebar serverId={serverId} />}
      />
      <ServerJoinBar
        inviteCode={server.inviteCode}
        isMember={!!member}
        isLoggedIn={!!profile}
        serverName={server.name}
      />
      {channel.type === "TEXT" && (
        <>
          <ChatMessages
            name={channel.name}
            member={member}
            chatId={channel.id}
            apiUrl="/api/messages"
            socketUrl="/api/socket/messages"
            socketQuery={{ channelId: channel.id, serverId }}
            paramKey="channelId"
            paramValue={channel.id}
            type="channel"
          />
          {member ? (
            <ChatInput
              apiUrl="/api/socket/messages"
              query={{ channelId: channel.id, serverId }}
              name={channel.name}
              type="channel"
            />
          ) : (
            <div className="p-4 text-center text-muted-foreground text-sm border-t">
              Войдите, чтобы отправлять сообщения
            </div>
          )}
        </>
      )}
      {channel.type === "AUDIO" && (
        <div className="flex-1 min-h-0 flex flex-col overflow-hidden">
          {member ? (
            <MediaRoom audio={true} video={false} chatId={channel.id} userName={profile!.name} />
          ) : (
            <div className="flex-1 flex items-center justify-center text-muted-foreground p-4">
              Войдите, чтобы подключиться к голосовому каналу
            </div>
          )}
        </div>
      )}
      {channel.type === "VIDEO" && (
        <div className="flex-1 min-h-0 flex flex-col overflow-hidden">
          {member ? (
            <MediaRoom audio={true} video={true} chatId={channel.id} userName={profile!.name} />
          ) : (
            <div className="flex-1 flex items-center justify-center text-muted-foreground p-4">
              Войдите, чтобы подключиться к видеоканалу
            </div>
          )}
        </div>
      )}
    </div>
  );
};

export default ChannelId;
