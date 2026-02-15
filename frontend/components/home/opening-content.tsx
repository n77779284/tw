"use client";

import { useEffect, useState } from "react";
import { getFeaturedServers } from "@/lib/backend-api";
import type { Server } from "@/types";
import { ServerCard } from "./opening/server-card";
import { MOCK_SERVERS } from "./opening/mock-servers";

export function OpeningContent() {
  const [servers, setServers] = useState<Server[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let cancelled = false;
    getFeaturedServers()
      .then((data) => {
        if (!cancelled) setServers(Array.isArray(data) ? data : []);
      })
      .catch((e) => {
        if (!cancelled) setError(e?.message ?? "Ошибка загрузки");
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });
    return () => {
      cancelled = true;
    };
  }, []);

  if (loading) {
    return (
      <div className="flex-1 flex items-center justify-center text-muted-foreground text-sm">
        Загрузка…
      </div>
    );
  }

  if (error) {
    return (
      <div className="flex-1 flex items-center justify-center text-destructive text-sm">
        {error}
      </div>
    );
  }

  const displayServers = servers.length > 0 ? servers : MOCK_SERVERS;

  return (
    <div className="flex-1 flex flex-col min-h-0 p-4">
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
        {displayServers.map((server) => (
          <ServerCard key={server.id} server={server} />
        ))}
      </div>
    </div>
  );
}
