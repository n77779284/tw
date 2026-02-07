import { currentProfile } from "@/lib/current-profile";
import { joinServerByInvite, getServerByInviteCode } from "@/lib/backend-api";
import { redirect } from "next/navigation";
import Link from "next/link";
import { cookies } from "next/headers";

interface InviteCodePageProps {
  params: { inviteCode: string };
}

const InviteCodePage: React.FC<InviteCodePageProps> = async ({ params }) => {
  if (!params.inviteCode) return redirect("/");
  const profile = await currentProfile();
  if (profile) {
    const token = (await cookies()).get("backend_token")?.value ?? null;
    try {
      const server = token ? await joinServerByInvite(params.inviteCode, token) : null;
      if (server?.id) return redirect(`/servers/${server.id}`);
    } catch {
      return redirect("/");
    }
    return null;
  }
  try {
    const server = await getServerByInviteCode(params.inviteCode);
    if (!server?.id) return redirect("/");
    return (
      <div className="flex flex-col items-center justify-center min-h-[60vh] gap-4 p-4">
        <p className="text-muted-foreground text-center">
          Вас пригласили на сервер <strong>{server.name}</strong>
        </p>
        <div className="flex gap-3">
          <Link
            href={`/servers/${server.id}`}
            className="text-sm font-medium text-primary hover:underline"
          >
            Смотреть сервер
          </Link>
          <Link
            href="/sign-in"
            className="text-sm font-medium text-primary hover:underline"
          >
            Войти чтобы присоединиться
          </Link>
        </div>
      </div>
    );
  } catch {
    return redirect("/");
  }
};

export default InviteCodePage;
