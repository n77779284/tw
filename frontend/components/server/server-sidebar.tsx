import { currentProfile } from "@/lib/current-profile";
import { getServer } from "@/lib/backend-api";
import {
  Channel,
  ChannelType,
  Member,
  MemberRole,
  Profile,
  Server,
  ServerWithMembersWithProfile,
} from "@/types";
import { redirect } from "next/navigation";
import { cookies } from "next/headers";
import ServerHeader from "./server-header";
import { ScrollArea } from "@/components/ui/scroll-area";
import { ServerSearch } from "./server-search";
import { Hash, Mic, ShieldAlert, ShieldCheck, Video } from "lucide-react";
import { Separator } from "../ui/separator";
import { ServerSection } from "./server-section";
import { ServerChannel } from "./server-channel";
import { ServerMember } from "./server-member";
import { ModeToggle } from "../mode-toggle";
import { UserButton } from "@/components/navigation/user-button";

interface ServerSidebarProps {
  serverId: string;
}

const iconMap = {
  ["TEXT"]: <Hash className="mr-2 h-4 w-4" />,
  ["AUDIO"]: <Mic className="mr-2 h-4 w-4" />,
  ["VIDEO"]: <Video className="mr-2 h-4 w-4" />,
};

const roleIconMap = {
  ["GUEST"]: null,
  ["MODERATOR"]: <ShieldCheck className="mr-2 h-4 w-4 text-indigo-500" />,
  ["ADMIN"]: <ShieldAlert className="mr-2 h-4 w-4 text-rose-500" />,
};

const ServerSidebar: React.FC<ServerSidebarProps> = async ({ serverId }) => {
  const profile = await currentProfile();
  const token = (await cookies()).get("backend_token")?.value ?? null;
  const server = await getServer(serverId, token);
  if (!server) return redirect("/");
  const channels = server.channels ?? [];
  const allMembers = server.members ?? [];
  const textChannels = channels.filter((c: Channel) => c.type === "TEXT");
  const audioChannels = channels.filter((c: Channel) => c.type === "AUDIO");
  const vidioChannels = channels.filter((c: Channel) => c.type === "VIDEO");
  const role = profile
    ? allMembers.find((m: Member) => m.profileId === profile.id)?.role
    : undefined;
  const members = profile
    ? allMembers.filter((m: Member) => m.profileId !== profile.id)
    : allMembers;
  const serverWithMembers: ServerWithMembersWithProfile = {
    ...(server as Server),
    members: allMembers,
  };

  const bannerUrl = server.bannerUrl;

  return (
    <div className="flex flex-col h-full text-primary w-full dark:bg-[#2B2D31] bg-[#F2F3F5]">
      {bannerUrl ? (
        <div className="w-full h-32 shrink-0 overflow-hidden bg-zinc-300 dark:bg-zinc-700">
          <img
            src={bannerUrl}
            alt=""
            className="w-full h-full object-cover object-center"
          />
        </div>
      ) : null}
      <ServerHeader server={serverWithMembers} role={role} />
      <ScrollArea className="flex-1 px-3">
        <div className="mt-2">
          <ServerSearch
            data={[
              {
                label: "Text Channels",
                type: "channel",
                data: textChannels?.map((channel: Channel) => ({
                  icon: iconMap[channel.type],
                  name: channel.name,
                  id: channel.id,
                })),
              },
              {
                label: "Voice Channels",
                type: "channel",
                data: audioChannels?.map((channel: Channel) => ({
                  icon: iconMap[channel.type],
                  name: channel.name,
                  id: channel.id,
                })),
              },
              {
                label: "Video Channels",
                type: "channel",
                data: vidioChannels?.map((channel: Channel) => ({
                  icon: iconMap[channel.type],
                  name: channel.name,
                  id: channel.id,
                })),
              },
              {
                label: "Members",
                type: "member",
                data: members?.map(
                  (member: Member & { profile?: Profile }) => ({
                    icon: roleIconMap[member.role],
                    name: member.profile?.name ?? "",
                    id: member.id,
                  })
                ),
              },
            ]}
          />
        </div>

        <Separator className="bg-zinc-200 dark:bg-zinc-700 rounded-md my-2" />
        {!!textChannels?.length && (
          <div className="mb-2">
            <ServerSection
              sectionType="channels"
              channelType="TEXT"
              role={role}
              label="Text Channels"
            />
            <div className="space-y-[2px]">
              {textChannels.map((channel: Channel) => (
                <ServerChannel
                  key={channel.id}
                  channel={channel}
                  role={role}
                  server={serverWithMembers}
                />
              ))}
            </div>
          </div>
        )}

        {!!audioChannels?.length && (
          <div className="mb-2">
            <ServerSection
              sectionType="channels"
              channelType="AUDIO"
              role={role}
              label="Audio Channels"
            />
            <div className="space-y-[2px]">
              {audioChannels.map((channel: Channel) => (
                <ServerChannel
                  key={channel.id}
                  channel={channel}
                  role={role}
                  server={serverWithMembers}
                />
              ))}
            </div>
          </div>
        )}

        {!!vidioChannels?.length && (
          <div className="mb-2">
            <ServerSection
              sectionType="channels"
              channelType="VIDEO"
              role={role}
              label="Video Channels"
            />
            <div className="space-y-[2px]">
              {vidioChannels.map((channel: Channel) => (
                <ServerChannel
                  key={channel.id}
                  channel={channel}
                  role={role}
                  server={serverWithMembers}
                />
              ))}
            </div>
          </div>
        )}

        {!!members?.length && (
          <div className="mb-2">
            <ServerSection
              sectionType="members"
              role={role}
              label="Members"
              server={serverWithMembers}
            />
            <div className="space-y-[2px]">
              {members
                .filter((m): m is Member & { profile: Profile } => !!m.profile)
                .map((member) => (
                  <ServerMember
                    key={member.id}
                    member={member}
                    server={serverWithMembers}
                  />
                ))}
            </div>
          </div>
        )}
      </ScrollArea>
      <div className="mt-auto px-3 pb-3 flex flex-col gap-y-2 ">
        <div className="flex items-center gap-2 justify-between w-full">
          {profile ? (
            <div className="flex items-center gap-3">
              <UserButton
                name={profile.name.trim()}
                imageUrl={profile.imageUrl}
              />

              <span className="text-sm font-medium text-primary">
                @{profile.name.trim()}
              </span>
            </div>
          ) : (
            <a
              href="/sign-in"
              className="text-sm font-medium text-primary hover:underline"
            >
              Войти
            </a>
          )}
          <ModeToggle />
        </div>
        <div className="flex items-center gap-2 justify-center">
          <button className="text-[10px] font-medium text-primary hover:underline">Privacy</button>
          <div className="text-sm font-medium text-primary">·</div>
          <button className="text-[10px] font-medium text-primary hover:underline">Cookie Notes</button>
          <div className="text-sm font-medium text-primary">·</div>
          <button className="text-[10px] font-medium text-primary hover:underline">Terms of Service</button>
        </div>
      </div>
    </div>
  );
};

export default ServerSidebar;
