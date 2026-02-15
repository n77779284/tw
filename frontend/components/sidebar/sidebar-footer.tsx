import { ModeToggle } from "@/components/mode-toggle";
import { UserButton } from "@/components/navigation/user-button";

interface SidebarFooterProps {
  profile?: {
    name: string;
    imageUrl?: string | null;
  } | null;
}

export function SidebarFooter({ profile }: SidebarFooterProps) {
  return (
    <div className="mt-auto px-3 pb-3 flex flex-col gap-y-2">
      <div className="flex items-center gap-2 justify-between w-full">
        {profile ? (
          <div className="flex items-center gap-3">
            <UserButton name={profile.name.trim()} imageUrl={profile.imageUrl ?? undefined} />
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
        <button className="text-[10px] font-medium text-primary hover:underline">
          Privacy
        </button>
        <div className="text-sm font-medium text-primary">·</div>
        <button className="text-[10px] font-medium text-primary hover:underline">
          Cookie Notes
        </button>
        <div className="text-sm font-medium text-primary">·</div>
        <button className="text-[10px] font-medium text-primary hover:underline">
          Terms of Service
        </button>
      </div>
    </div>
  );
}
