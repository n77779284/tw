"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { getReels, getBackendToken } from "@/lib/backend-api";
import type { ReelRecord } from "@/types";

interface Pagination {
  total_pages: number;
  current_page: number;
}

export function useExploreReels(serverId: string | null) {
  const [reels, setReels] = useState<ReelRecord[]>([]);
  const [pagination, setPagination] = useState<Pagination | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [isFetching, setIsFetching] = useState(false);
  const pageRef = useRef(1);

  const fetchReels = useCallback(
    async (page: number) => {
      if (page === 1) {
        setIsLoading(true);
      } else {
        setIsFetching(true);
      }
      try {
        const token = getBackendToken();
        const data = await getReels(page, token ?? null, serverId);
        const records = data?.Records ?? [];
        setReels((prev) => (page === 1 ? records : [...prev, ...records]));
        if (data?.Pagination) {
          setPagination({
            total_pages: data.Pagination.total_pages,
            current_page: data.Pagination.current_page,
          });
        }
      } catch {
        if (page === 1) setReels([]);
      } finally {
        setIsLoading(false);
        setIsFetching(false);
      }
    },
    [serverId]
  );

  useEffect(() => {
    pageRef.current = 1;
    fetchReels(1);
  }, [fetchReels]);

  useEffect(() => {
    const onRefresh = () => {
      pageRef.current = 1;
      fetchReels(1);
    };
    window.addEventListener("reels-refresh", onRefresh);
    return () => window.removeEventListener("reels-refresh", onRefresh);
  }, [fetchReels]);

  const observerRef = useRef<IntersectionObserver | null>(null);

  const lastCardRef = useCallback(
    (node: HTMLDivElement | null) => {
      if (observerRef.current) {
        observerRef.current.disconnect();
        observerRef.current = null;
      }
      if (
        !node ||
        isFetching ||
        isLoading ||
        !pagination ||
        pageRef.current >= pagination.total_pages
      )
        return;

      observerRef.current = new IntersectionObserver(
        ([entry]) => {
          if (
            !entry.isIntersecting ||
            isFetching ||
            isLoading ||
            !pagination ||
            pageRef.current >= pagination.total_pages
          )
            return;
          const nextPage = pageRef.current + 1;
          pageRef.current = nextPage;
          fetchReels(nextPage);
        },
        { threshold: 0.1 }
      );
      observerRef.current.observe(node);
    },
    [pagination, isFetching, isLoading, fetchReels]
  );

  useEffect(() => {
    return () => observerRef.current?.disconnect();
  }, []);

  return { reels, pagination, isLoading, isFetching, fetchReels, lastCardRef };
}
