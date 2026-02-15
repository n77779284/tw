"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { Radio } from "lucide-react";

import { ResultCard, ResultCardSkeleton } from "@/components/stream/result-card";
import { Button } from "@/components/ui/button";
import { getAllStreams, type TwitchStream, type StreamUser } from "@/lib/backend-api";

type StreamWithUser = TwitchStream & { User?: StreamUser };

export function StreamsContent() {
  const [streams, setStreams] = useState<StreamWithUser[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const fetchStreams = async () => {
      try {
        setLoading(true);
        const response = await getAllStreams(1, 50);
        setStreams(response.Records);
      } catch (err) {
        console.error("Error fetching streams:", err);
        setError("Не удалось загрузить стримы");
      } finally {
        setLoading(false);
      }
    };

    fetchStreams();
  }, []);

  if (loading) {
    return (
      <div className="flex-1 flex flex-col gap-4">
        <div className="flex justify-between items-center">
          <h2 className="text-lg font-semibold">Стримы</h2>
          <Link href="/streams">
            <Button variant="outline" size="sm">
              Все стримы
            </Button>
          </Link>
        </div>
        <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-4">
          {[...Array(6)].map((_, i) => (
            <ResultCardSkeleton key={i} />
          ))}
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="flex-1 flex flex-col items-center justify-center gap-2 py-16 text-muted-foreground min-h-0">
        <Radio className="h-10 w-10" />
        <p className="text-sm font-medium">{error}</p>
        <Link href="/streams">
          <Button variant="outline" size="sm">
            Перейти к стримам
          </Button>
        </Link>
      </div>
    );
  }

  const liveStreams = streams.filter((s) => s.is_live);
  const offlineStreams = streams.filter((s) => !s.is_live);
  const hasStreams = liveStreams.length > 0 || offlineStreams.length > 0;

  if (!hasStreams) {
    return (
      <div className="flex-1 flex flex-col items-center justify-center gap-2 py-16 text-muted-foreground min-h-0">
        <Radio className="h-10 w-10" />
        <p className="text-sm font-medium">Нет стримов</p>
        <p className="text-xs text-center max-w-[280px]">
          Начните стримить через OBS или дождитесь онлайн-стримов.
        </p>
        <Link href="/streaming">
          <Button variant="default" size="sm" className="mt-2">
            <Radio className="h-4 w-4 mr-2" />
            Начать стрим
          </Button>
        </Link>
      </div>
    );
  }

  return (
    <div className="flex-1 flex flex-col min-h-0 gap-6 overflow-auto">
      {/* <div className="flex justify-between items-center shrink-0">
        <h2 className="text-lg font-semibold">Стримы</h2>
        <Link href="/streams">
          <Button variant="outline" size="sm">
            Все стримы
          </Button>
        </Link>
      </div> */}

      {liveStreams.length > 0 && (
        <div>
          <div className="mb-3 flex items-center gap-2">
            <span className="h-2 w-2 bg-rose-500 rounded-full animate-pulse" />
            <span className="text-sm font-medium">В эфире</span>
          </div>
          <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-4">
            {liveStreams.map((stream) => (
              <ResultCard key={stream.stream_id} data={stream} />
            ))}
          </div>
        </div>
      )}

      {offlineStreams.length > 0 && (
        <div>
          <div className="mb-3 text-sm font-medium text-muted-foreground">
            Офлайн-каналы
          </div>
          <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-4">
            {offlineStreams.slice(0, 8).map((stream) => (
              <ResultCard key={stream.stream_id} data={stream} />
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
