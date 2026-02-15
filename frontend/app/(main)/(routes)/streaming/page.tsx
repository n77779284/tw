"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { Loader2, Radio } from "lucide-react";

import { getMyStream, getBackendToken, type TwitchStream } from "@/lib/backend-api";
import { Button } from "@/components/ui/button";

import { UrlCard } from "./_components/url-card";
import { KeyCard } from "./_components/key-card";
import { ConnectModal } from "./_components/connect-modal";
import { ChatSettings, ChatSettingsSkeleton } from "./_components/chat-settings";

function StreamingContent() {
  const [stream, setStream] = useState<TwitchStream | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const fetchStream = async () => {
    try {
      setLoading(true);
      const response = await getMyStream();
      setStream(response.stream);
    } catch (err) {
      console.error("Error fetching stream:", err);
      setError("Failed to load stream settings");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchStream();
  }, []);

  if (loading) {
    return (
      <div className="p-6">
        <div className="flex items-center justify-between mb-6">
          <div>
            <h1 className="text-2xl font-bold">Start Streaming</h1>
            <p className="text-muted-foreground">
              Configure your stream settings and get connection details
            </p>
          </div>
        </div>
        <div className="space-y-4">
          <div className="rounded-xl bg-muted p-6 h-24 animate-pulse" />
          <div className="rounded-xl bg-muted p-6 h-24 animate-pulse" />
          <ChatSettingsSkeleton />
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="h-full flex flex-col items-center justify-center">
        <p className="text-muted-foreground">{error}</p>
        <Button onClick={fetchStream} variant="outline" className="mt-4">
          Try again
        </Button>
      </div>
    );
  }

  return (
    <div className="p-6">
      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="text-2xl font-bold flex items-center gap-2">
            <Radio className="h-6 w-6" />
            Start Streaming
          </h1>
          <p className="text-muted-foreground">
            Configure your stream settings and get connection details for OBS or
            other streaming software
          </p>
        </div>
        <ConnectModal onSuccess={fetchStream} />
      </div>
      <div className="space-y-4">
        <UrlCard value={stream?.server_url || null} />
        <KeyCard value={stream?.stream_key || null} />
        {stream && <ChatSettings stream={stream} onUpdate={fetchStream} />}
      </div>

      <div className="mt-8 p-6 rounded-xl bg-muted/50 border">
        <h3 className="font-semibold text-lg mb-4">How to start streaming:</h3>
        <ol className="list-decimal list-inside space-y-2 text-muted-foreground">
          <li>Click Generate connection to get your Server URL and Stream Key</li>
          <li>Open OBS Studio or your preferred streaming software</li>
          <li>Go to Settings → Stream</li>
          <li>Select Custom as the Service</li>
          <li>Paste the Server URL and Stream Key</li>
          <li>Click Start Streaming in OBS</li>
          <li>Your stream will appear live on the platform!</li>
        </ol>
      </div>
    </div>
  );
}

export default function StreamingPage() {
  const router = useRouter();
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
  }, []);

  useEffect(() => {
    if (!mounted) return;
    const token = getBackendToken();
    if (!token) {
      router.push("/sign-in");
    }
  }, [mounted, router]);

  if (!mounted) {
    return (
      <div className="p-6">
        <div className="flex items-center justify-center py-20">
          <Loader2 className="h-8 w-8 animate-spin text-muted-foreground" />
        </div>
      </div>
    );
  }

  const token = getBackendToken();
  if (!token) {
    return (
      <div className="p-6">
        <div className="flex items-center justify-center py-20">
          <Loader2 className="h-8 w-8 animate-spin text-muted-foreground" />
        </div>
      </div>
    );
  }

  return <StreamingContent />;
}
