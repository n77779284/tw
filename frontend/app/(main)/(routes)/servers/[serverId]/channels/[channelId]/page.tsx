import { ChatHeader } from "@/components/chat/chat-header";
import { ChatInput } from "@/components/chat/chat-input";
import { ChatMessages } from "@/components/chat/chat-messages";
import { MediaRoom } from "@/components/media-room";
import { currentProfile } from "@/lib/current-profile";
import { getServer } from "@/lib/backend-api";
import { redirect } from "next/navigation";
import { cookies } from "next/headers";

interface ChannelIdProps {
  params: { serverId: string; channelId: string };
}

const ChannelId: React.FC<ChannelIdProps> = async ({
  params: { serverId, channelId },
}) => {
  const profile = await currentProfile();
  if (!profile) return redirect("/sign-in");
  const token = (await cookies()).get("backend_token")?.value;
  if (!token) return redirect("/sign-in");
  const server = await getServer(serverId, token);
  const channel = server?.channels?.find((c: { id: string }) => c.id === channelId);
  const member = server?.members?.find((m: { profileId: string }) => m.profileId === profile.id);
  if (!channel || !member) return redirect("/");

  return (
    <div className="bg-white dark:bg-[#313338] flex flex-col h-full">
      <ChatHeader
        name={channel.name}
        serverId={channel.serverId || serverId}
        type="channel"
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
          <ChatInput
            apiUrl="/api/socket/messages"
            query={{ channelId: channel.id, serverId }}
            name={channel.name}
            type="channel"
          />
        </>
      )}
      {channel.type === "AUDIO" && (
        <MediaRoom audio={true} video={false} chatId={channel.id} userName={profile.name} />
      )}
      {channel.type === "VIDEO" && (
        <MediaRoom audio={true} video={true} chatId={channel.id} userName={profile.name} />
      )}
    </div>
  );
};

export default ChannelId;
