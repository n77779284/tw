import { currentProfile } from "@/lib/current-profile";
import { joinServerByInvite } from "@/lib/backend-api";
import { redirect } from "next/navigation";

interface InviteCodePageProps {
  params: { inviteCode: string };
}

const InviteCodePage: React.FC<InviteCodePageProps> = async ({ params }) => {
  const profile = await currentProfile();
  if (!profile) return redirect("/sign-in");
  if (!params.inviteCode) return redirect("/");
  try {
    const server = await joinServerByInvite(params.inviteCode);
    if (server?.id) return redirect(`/servers/${server.id}`);
  } catch {
    return redirect("/");
  }
  return null;
};

export default InviteCodePage;
