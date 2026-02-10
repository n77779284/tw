"use client";

import React, { useEffect, useState, useCallback } from "react";
import { X, Loader2 } from "lucide-react";
import { getReelComments, addReelComment, getBackendToken } from "@/lib/backend-api";
import type { ReelRecord } from "@/types";
import type { ReelComment } from "@/types";
import { formatDistanceToNow } from "date-fns";

interface ReelsCommentsModalProps {
  reel: ReelRecord | null;
  onClose: () => void;
  onCommentAdded?: () => void;
}

function getInitials(name: string): string {
  if (!name?.trim()) return "?";
  const parts = name.trim().split(/\s+/);
  if (parts.length >= 2) return (parts[0][0] + parts[1][0]).toUpperCase();
  return name.slice(0, 2).toUpperCase();
}

export function ReelsCommentsModal({ reel, onClose, onCommentAdded }: ReelsCommentsModalProps) {
  const [comments, setComments] = useState<ReelComment[]>([]);
  const [loading, setLoading] = useState(true);
  const [submitLoading, setSubmitLoading] = useState(false);
  const [input, setInput] = useState("");

  const fetchComments = useCallback(async () => {
    if (!reel) return;
    setLoading(true);
    try {
      const token = getBackendToken();
      const data = token
        ? await getReelComments(reel.social_id, 1, 50, token)
        : { Records: [], Pagination: { total_records: 0 } };
      setComments(data?.Records ?? []);
    } catch {
      setComments([]);
    } finally {
      setLoading(false);
    }
  }, [reel?.social_id]);

  useEffect(() => {
    fetchComments();
  }, [fetchComments]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!reel || !input.trim()) return;
    const token = getBackendToken();
    if (!token) return;
    setSubmitLoading(true);
    try {
      await addReelComment(reel.social_id, input.trim(), reel.User.user_id, token);
      setInput("");
      await fetchComments();
      onCommentAdded?.();
    } catch {
      // keep input
    } finally {
      setSubmitLoading(false);
    }
  };

  if (!reel) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60" onClick={onClose}>
      <div
        className="bg-background rounded-lg shadow-xl max-w-md w-full max-h-[85vh] flex flex-col"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between p-3 border-b shrink-0">
          <h3 className="font-semibold text-foreground">Комментарии</h3>
          <button
            type="button"
            onClick={onClose}
            className="rounded-full p-1.5 hover:bg-muted text-muted-foreground"
            aria-label="Закрыть"
          >
            <X className="h-5 w-5" />
          </button>
        </div>
        <div className="flex-1 overflow-y-auto min-h-0 p-3">
          {loading ? (
            <div className="flex justify-center py-8">
              <Loader2 className="h-8 w-8 animate-spin text-muted-foreground" />
            </div>
          ) : comments.length === 0 ? (
            <p className="text-sm text-muted-foreground text-center py-6">Пока нет комментариев</p>
          ) : (
            <ul className="space-y-3">
              {comments.map((c) => (
                <li key={c.comment_id} className="flex gap-2">
                  <div className="shrink-0 w-8 h-8 rounded-full bg-muted flex items-center justify-center text-xs font-medium text-muted-foreground">
                    {c.commenter ? getInitials(c.commenter.user_name) : "?"}
                  </div>
                  <div className="min-w-0 flex-1">
                    <p className="text-sm font-medium text-foreground">
                      {c.commenter?.user_name ?? "User"}
                    </p>
                    <p className="text-sm text-muted-foreground break-words">{c.comment}</p>
                    {c.createdAt && (
                      <p className="text-xs text-muted-foreground mt-0.5">
                        {formatDistanceToNow(new Date(c.createdAt), { addSuffix: true })}
                      </p>
                    )}
                  </div>
                </li>
              ))}
            </ul>
          )}
        </div>
        <form onSubmit={handleSubmit} className="p-3 border-t shrink-0">
          <div className="flex gap-2">
            <input
              type="text"
              value={input}
              onChange={(e) => setInput(e.target.value)}
              placeholder="Добавить комментарий..."
              className="flex-1 rounded-lg border bg-background px-3 py-2 text-sm placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-ring"
              maxLength={500}
            />
            <button
              type="submit"
              disabled={!input.trim() || submitLoading}
              className="rounded-lg bg-primary px-4 py-2 text-sm font-medium text-primary-foreground hover:bg-primary/90 disabled:opacity-50 disabled:pointer-events-none"
            >
              {submitLoading ? <Loader2 className="h-4 w-4 animate-spin" /> : "Отправить"}
            </button>
          </div>
          {!getBackendToken() && (
            <p className="text-xs text-muted-foreground mt-2">Войдите, чтобы оставить комментарий</p>
          )}
        </form>
      </div>
    </div>
  );
}
