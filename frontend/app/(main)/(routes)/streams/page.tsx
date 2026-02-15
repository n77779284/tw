"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { Loader2, Radio } from "lucide-react";

import { ResultCard, ResultCardSkeleton } from "@/components/stream/result-card";
import { Button } from "@/components/ui/button";
import { getAllStreams, type TwitchStream, type StreamUser } from "@/lib/backend-api";

type StreamWithUser = TwitchStream & { User?: StreamUser };

export default function StreamsPage() {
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
        setError("Failed to load streams");
      } finally {
        setLoading(false);
      }
    };

    fetchStreams();
  }, []);

  if (loading) {
    return (
      <div className="p-6">
        <div className="mb-6 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
          <div>
            <h1 className="text-2xl font-bold">Streams</h1>
            <p className="text-muted-foreground">Watch live and recent streams</p>
          </div>
          <Link href="/streaming">
            <Button variant="default" className="shrink-0">
              <Radio className="h-4 w-4 mr-2" />
              Go live
            </Button>
          </Link>
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 2xl:grid-cols-6 gap-4">
          {[...Array(12)].map((_, i) => (
            <ResultCardSkeleton key={i} />
          ))}
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="p-6">
        <div className="mb-6 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
          <div>
            <h1 className="text-2xl font-bold">Streams</h1>
            <p className="text-muted-foreground">Watch live and recent streams</p>
          </div>
          <Link href="/streaming">
            <Button variant="default" className="shrink-0">
              <Radio className="h-4 w-4 mr-2" />
              Go live
            </Button>
          </Link>
        </div>
        <div className="flex flex-col items-center justify-center py-20">
          <p className="text-muted-foreground">{error}</p>
        </div>
      </div>
    );
  }

  if (streams.length === 0) {
    return (
      <div className="p-6">
        <div className="mb-6 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
          <div>
            <h1 className="text-2xl font-bold">Streams</h1>
            <p className="text-muted-foreground">Watch live and recent streams</p>
          </div>
          <Link href="/streaming">
            <Button variant="default" className="shrink-0">
              <Radio className="h-4 w-4 mr-2" />
              Go live
            </Button>
          </Link>
        </div>
        <div className="flex flex-col items-center justify-center py-20">
          <p className="text-muted-foreground text-lg">No streams yet</p>
          <p className="text-muted-foreground text-sm mt-2">
            Be the first to start streaming!
          </p>
        </div>
      </div>
    );
  }

  const liveStreams = streams.filter((s) => s.is_live);
  const offlineStreams = streams.filter((s) => !s.is_live);

  return (
    <div className="p-6 space-y-8">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 -mt-2 mb-2">
        <div>
          <h1 className="text-2xl font-bold">Streams</h1>
          <p className="text-muted-foreground">Watch live and recent streams</p>
        </div>
        <Link href="/streaming">
          <Button variant="default" className="shrink-0">
            <Radio className="h-4 w-4 mr-2" />
            Go live
          </Button>
        </Link>
      </div>
      {liveStreams.length > 0 && (
        <div>
          <div className="mb-4">
            <h2 className="text-xl font-bold flex items-center gap-2">
              <span className="h-2 w-2 bg-rose-500 rounded-full animate-pulse" />
              Live Now
            </h2>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 2xl:grid-cols-6 gap-4">
            {liveStreams.map((stream) => (
              <ResultCard key={stream.stream_id} data={stream} />
            ))}
          </div>
        </div>
      )}

      {offlineStreams.length > 0 && (
        <div>
          <div className="mb-4">
            <h2 className="text-xl font-bold text-muted-foreground">
              Offline Channels
            </h2>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 2xl:grid-cols-6 gap-4">
            {offlineStreams.map((stream) => (
              <ResultCard key={stream.stream_id} data={stream} />
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
