import { currentProfile } from "@/lib/current-profile";
import { MainTabs } from "./main-tabs";
import { ModeToggle } from "../mode-toggle";
import { UserButton } from "@/components/navigation/user-button";

export async function NoServerSidebar() {
  const profile = await currentProfile();

  return (
    <div className="flex flex-col h-full text-primary w-full dark:bg-[#2B2D31] bg-[#F2F3F5]">
      <MainTabs />
      <div className="flex-1 min-h-0" />
      <div className="mt-auto px-3 pb-3 flex flex-col gap-y-2">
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
    </div>
  );
}
