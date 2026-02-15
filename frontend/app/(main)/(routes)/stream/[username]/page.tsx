"use client";

import { useEffect, useState } from "react";
import { notFound } from "next/navigation";
import { Loader2 } from "lucide-react";

import { StreamPlayer } from "@/components/stream-player";
import { getStreamByUsername, type StreamPageData } from "@/lib/backend-api";

interface StreamPageProps {
  params: {
    username: string;
  };
}

export default function StreamPage({ params }: StreamPageProps) {
  const [data, setData] = useState<StreamPageData | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const fetchStream = async () => {
      try {
        setLoading(true);
        const result = await getStreamByUsername(params.username);
        setData(result);
      } catch (err: any) {
        console.error("Error fetching stream:", err);
        if (err.message?.includes("not found") || err.message?.includes("blocked")) {
          setError("not_found");
        } else {
          setError("error");
        }
      } finally {
        setLoading(false);
      }
    };

    fetchStream();
  }, [params.username]);

  if (loading) {
    return (
      <div className="h-full flex items-center justify-center">
        <Loader2 className="h-8 w-8 animate-spin text-muted-foreground" />
      </div>
    );
  }

  if (error === "not_found" || !data) {
    notFound();
  }

  if (error) {
    return (
      <div className="h-full flex flex-col items-center justify-center">
        <p className="text-muted-foreground">Something went wrong</p>
      </div>
    );
  }

  return (
    <StreamPlayer
      user={data.user}
      stream={data.stream}
      isFollowing={data.isFollowing}
    />
  );
}
