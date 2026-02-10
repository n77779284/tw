"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { getFeaturedServers } from "@/lib/backend-api";
import type { Server } from "@/types";
import { ActionTooltip } from "@/components/action-tooltip";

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

  const mockServers: Server[] = [
    {
      id: "mock-1",
      name: "Gaming Hub",
      imageUrl: "https://via.placeholder.com/40",
      bannerUrl: "https://via.placeholder.com/400x225",
      inviteCode: "gaming-hub",
      profileId: "mock-profile-1",
    },
    {
      id: "mock-2",
      name: "Music Studio",
      imageUrl: "https://via.placeholder.com/40",
      bannerUrl: "https://via.placeholder.com/400x225",
      inviteCode: "music-studio",
      profileId: "mock-profile-2",
    },
    {
      id: "mock-3",
      name: "Tech Talk",
      imageUrl: "https://via.placeholder.com/40",
      bannerUrl: "https://via.placeholder.com/400x225",
      inviteCode: "tech-talk",
      profileId: "mock-profile-3",
    },
    {
      id: "mock-4",
      name: "Art Community",
      imageUrl: "https://via.placeholder.com/40",
      bannerUrl: "https://via.placeholder.com/400x225",
      inviteCode: "art-community",
      profileId: "mock-profile-4",
    },
  ];

  const displayServers = servers.length > 0 ? servers : mockServers;

  return (
    <div className="flex-1 flex flex-col min-h-0 p-4">
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
        {displayServers.map((server) => (
          <Link
            key={server.id}
            href={`/servers/${server.id}`}
            className="rounded-lg bg-[#F2F3F5] dark:bg-[#2B2D31] text-primary shadow-sm overflow-hidden hover:opacity-90 transition-opacity focus:outline-none focus:ring-2 focus:ring-ring"
          >
            <div className="aspect-video bg-muted flex items-center justify-center">
              {server.bannerUrl ? (
                <img
                  src={server.bannerUrl}
                  alt="banner"
                  className="w-full h-full object-cover"
                />
              ) : (
                <span className="text-4xl text-muted-foreground">
                  {server.name.slice(0, 1).toUpperCase()}
                </span>
              )}
            </div>
            <div className="pt-8 pb-4 p-5 relative flex flex-col gap-4 dark:color-[#d1d1d1] color-[#000000]">
              <div className="absolute top-[-30px] left-[15px] border-4 border-[#F2F3F5] dark:border-[#2B2D31] rounded-[15px]">
                <img
                  src={server.imageUrl}
                  alt="icon"
                  className="w-10 h-10 object-cover"
                />
              </div>
              <div className="flex items-center justify-between gap-2">
                <div className="font-medium">{server.name}</div>
                <div className="flex items-center gap-3">
                  <ActionTooltip label="Рейт" side="top">
                    <svg
                      width="16"
                      height="16"
                      viewBox="0 0 16 16"
                      fill="none"
                      xmlns="http://www.w3.org/2000/svg"
                      className="shrink-0"
                      aria-hidden
                    >
                      <path
                        fillRule="evenodd"
                        clipRule="evenodd"
                        d="M6.21606 15L6.10495 16H8.11726L8.22837 15H10.003C12.2105 15 14 13.2105 14 11.003C14 9.12963 12.6989 7.5076 10.8701 7.1012L9.14852 6.71864L9.45059 4H13V1H9.78393L9.89504 0H7.88273L7.77162 1H5.99699C3.78951 1 2 2.78951 2 4.99699C2 6.87037 3.30115 8.4924 5.12992 8.8988L6.85147 9.28136L6.54939 12H3V15H6.21606ZM8.5617 12H10.003C10.5536 12 11 11.5536 11 11.003C11 10.5357 10.6754 10.1311 10.2193 10.0298L8.81528 9.71776L8.5617 12ZM7.1847 6.28223L7.43828 4H5.99699C5.44637 4 5 4.44637 5 4.99699C5 5.46427 5.32455 5.86887 5.78071 5.97023L7.1847 6.28223Z"
                        fill="currentColor"
                      />
                    </svg>
                  </ActionTooltip>
                  <ActionTooltip label="Сложность" side="top">
                    <svg
                      width="16"
                      height="16"
                      viewBox="0 0 16 16"
                      fill="none"
                      xmlns="http://www.w3.org/2000/svg"
                      className="shrink-0"
                      aria-hidden
                    >
                      <path
                        d="M14 8C13.9999 7.86758 13.9956 7.73526 13.9869 7.60324C13.9591 7.18107 14.1448 6.76215 14.5113 6.55078L15.0623 6.233C15.5408 5.95706 15.7049 5.34545 15.4289 4.86702L14.4287 3.13346C14.1526 2.65484 13.5407 2.49089 13.0622 2.76735L12.5121 3.08527C12.1449 3.29744 11.6882 3.24786 11.3358 3.01201C11.1165 2.86525 10.8877 2.73312 10.651 2.61647C10.271 2.42917 10 2.05876 10 1.63507V1C10 0.447715 9.55229 0 9 0H7C6.44772 0 6 0.447715 6 1V1.63507C6 2.05876 5.72902 2.42917 5.34896 2.61647C5.11227 2.73312 4.88353 2.86525 4.66424 3.01201C4.31182 3.24786 3.85511 3.29744 3.48795 3.08527L2.93778 2.76735C2.45935 2.49089 1.84739 2.65484 1.57126 3.13346L0.571129 4.86702C0.295112 5.34545 0.459246 5.95706 0.937715 6.233L1.48846 6.55064C1.85508 6.76208 2.04069 7.1812 2.01303 7.60352C1.99573 7.86756 1.99573 8.13244 2.01303 8.39648C2.04069 8.8188 1.85508 9.23792 1.48846 9.44936L0.937715 9.767C0.459247 10.0429 0.295112 10.6545 0.571128 11.133L1.57138 12.8668C1.84746 13.3453 2.45928 13.5093 2.93769 13.233L3.48821 12.915C3.85525 12.7031 4.31172 12.7526 4.66403 12.9883C4.88333 13.135 5.11206 13.267 5.34874 13.3836C5.72891 13.5709 6 13.9413 6 14.3651V15C6 15.5523 6.44772 16 7 16H9C9.55229 16 10 15.5523 10 15V14.3649C10 13.9412 10.271 13.5708 10.651 13.3835C10.8877 13.2669 11.1165 13.1347 11.3358 12.988C11.6882 12.7521 12.1449 12.7026 12.5121 12.9147L13.0622 13.2327C13.5407 13.5091 14.1526 13.3452 14.4287 12.8665L15.4289 11.133C15.7049 10.6545 15.5408 10.0429 15.0623 9.767L14.5113 9.44922C14.1448 9.23785 13.9591 8.81893 13.9869 8.39676C13.9956 8.26474 13.9999 8.13242 14 8ZM10 8C10 8.39556 9.8827 8.78224 9.66294 9.11114C9.44318 9.44004 9.13082 9.69638 8.76537 9.84776C8.39992 9.99914 7.99778 10.0387 7.60982 9.96157C7.22186 9.8844 6.86549 9.69392 6.58579 9.41421C6.30608 9.13451 6.1156 8.77814 6.03843 8.39018C5.96126 8.00222 6.00087 7.60009 6.15224 7.23463C6.30362 6.86918 6.55996 6.55682 6.88886 6.33706C7.21776 6.1173 7.60444 6 8 6C8.53043 6 9.03914 6.21071 9.41422 6.58579C9.78929 6.96086 10 7.46957 10 8Z"
                        fill="currentColor"
                      />
                    </svg>
                  </ActionTooltip>
                  <ActionTooltip label="Тип сервера" side="top">
                    <svg
                      width="16"
                      height="16"
                      viewBox="0 0 16 16"
                      fill="none"
                      xmlns="http://www.w3.org/2000/svg"
                      className="shrink-0"
                      aria-hidden
                    >
                      <path
                        d="M1 7L2.6906 0L4.48202 1.9875C7.76034 -0.304295 12.1446 0.133816 15 3.30183L13.6667 4.78112C11.5527 2.4357 8.36129 2.01407 5.85993 3.51624L7.3094 5.12439L1 7Z"
                        fill="currentColor"
                      />
                      <path
                        d="M15 9L13.3094 16L11.5179 14.0125C8.2397 16.3043 3.85544 15.8662 1 12.6982L2.33334 11.2189C4.44734 13.5644 7.63867 13.9859 10.14 12.4838L8.69055 10.8756L15 9Z"
                        fill="currentColor"
                      />
                    </svg>
                  </ActionTooltip>
                </div>
              </div>
              <div className="text-sm">description</div>
              <div className="flex items-center justify-between">
                <div className="text-xs">High Five</div>
                <div className="text-xs">27.02.26</div>
              </div>
            </div>
          </Link>
        ))}
      </div>
    </div>
  );
}
