"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";
import { LogIn } from "lucide-react";

interface ServerJoinBarProps {
  inviteCode: string;
  isMember: boolean;
  isLoggedIn: boolean;
  serverName?: string;
}

export function ServerJoinBar({
  inviteCode,
  isMember,
  isLoggedIn,
  serverName,
}: ServerJoinBarProps) {
  const router = useRouter();
  const [loading, setLoading] = useState(false);

  if (isMember) return null;

  const handleJoin = async () => {
    setLoading(true);
    try {
      const res = await fetch("/api/servers/join", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ inviteCode }),
      });
      if (res.ok) {
        router.refresh();
      } else {
        const data = await res.json().catch(() => ({}));
        console.error(data?.message || "Failed to join");
      }
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="border-b bg-muted/50 dark:bg-zinc-800/50 px-4 py-3 flex items-center justify-between gap-4 flex-wrap">
      <p className="text-sm text-muted-foreground">
        {serverName ? (
          <>Вы не участник сервера «{serverName}».</>
        ) : (
          <>Вы не участник этого сервера.</>
        )}
      </p>
      {isLoggedIn ? (
        <Button
          size="sm"
          onClick={handleJoin}
          disabled={loading}
          className="shrink-0"
        >
          {loading ? "…" : "Присоединиться"}
        </Button>
      ) : (
        <Link href="/sign-in">
          <Button size="sm" variant="default" className="shrink-0 gap-1.5">
            <LogIn className="h-4 w-4" />
            Войти
          </Button>
        </Link>
      )}
    </div>
  );
}
