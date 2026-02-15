import { ChatHeader } from "@/components/chat/chat-header";
import { ChatInput } from "@/components/chat/chat-input";
import { ChatMessages } from "@/components/chat/chat-messages";
import { MediaRoom } from "@/components/media-room";
import { getOrCreateConversation } from "@/lib/conversation";
import { currentProfile } from "@/lib/current-profile";
import { getServer } from "@/lib/backend-api";
import { redirect } from "next/navigation";
import { cookies } from "next/headers";
import NavigationSidebar from "@/components/navigation/navigation-sidebar";
import ServerSidebar from "@/components/server/server-sidebar";

interface MemberIdPageProps {
  params: { serverId: string; memberId: string };
  searchParams: { video?: string };
}

const MemberIdPage: React.FC<MemberIdPageProps> = async ({
  params: { serverId, memberId },
  searchParams: { video },
}) => {
  const profile = await currentProfile();
  if (!profile) return redirect("/sign-in");
  const token = (await cookies()).get("backend_token")?.value;
  if (!token) return redirect("/sign-in");
  const server = await getServer(serverId, token);
  const currentMember = server?.members?.find((m: { profileId: string }) => m.profileId === profile.id);
  if (!currentMember) return redirect("/");
  const conversation = await getOrCreateConversation(currentMember.id, memberId);
  if (!conversation) return redirect(`/servers/${serverId}`);
  const memberOne = conversation.memberOne ?? (conversation as { MemberOne?: { profileId: string; profile: { name: string; imageUrl: string } } }).MemberOne;
  const memberTwo = conversation.memberTwo ?? (conversation as { MemberTwo?: { profileId: string; profile: { name: string; imageUrl: string } } }).MemberTwo;
  const otherMember = memberOne?.profileId === profile.id ? memberTwo : memberOne;
  if (!otherMember?.profile) return redirect(`/servers/${serverId}`);

  return (
    <div className="bg-white dark:bg-[#313338] flex flex-col h-full min-h-0">
      <ChatHeader
        name={otherMember.profile.name}
        type="conversation"
        imageUrl={otherMember.profile.imageUrl}
        serverId={serverId}
        navigationSidebar={<NavigationSidebar />}
        serverSidebar={<ServerSidebar serverId={serverId} />}
      />
      {video && (
        <div className="flex-1 min-h-0 flex flex-col overflow-hidden">
          <MediaRoom audio={true} video={true} chatId={conversation.id} userName={profile.name} />
        </div>
      )}
      {!video && (
        <>
          <ChatMessages
            name={otherMember.profile.name}
            member={currentMember}
            chatId={conversation.id}
            paramKey="conversationId"
            paramValue={conversation.id}
            type="conversation"
            apiUrl="/api/direct-messages"
            socketUrl="/api/socket/direct-messages"
            socketQuery={{ conversationId: conversation.id }}
          />
          <ChatInput
            name={otherMember.profile.name}
            type="conversation"
            apiUrl="/api/socket/direct-messages"
            query={{ conversationId: conversation.id }}
          />
        </>
      )}
    </div>
  );
};

export default MemberIdPage;
