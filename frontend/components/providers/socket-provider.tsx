"use client";

import { createContext, useContext, useEffect, useState } from "react";

import { io as ClientIO } from "socket.io-client";
import { getBackendToken, setBackendToken } from "@/lib/backend-api";

// Прямое подключение к бэкенду. В .env задай NEXT_PUBLIC_API_URL=http://localhost:3001
const SOCKET_URL = process.env.NEXT_PUBLIC_API_URL || "http://localhost:3001";

type SocketContextType = {
  socket: any | null;
  isConnected: boolean;
};

const SocketContext = createContext<SocketContextType>({
  socket: null,
  isConnected: false,
});

export const useSocket = () => useContext(SocketContext);

export const SocketProvider = ({ children }: { children: React.ReactNode }) => {
  const [socket, setSocket] = useState<any | null>(null);
  const [isConnected, setIsConnected] = useState(false);

  useEffect(() => {
    if (typeof window === "undefined") return;
    let socketInstance: any = null;

    const connect = (token: string | null) => {
      if (socketInstance) {
        socketInstance.removeAllListeners();
        socketInstance.disconnect();
      }
      socketInstance = new (ClientIO as any)(SOCKET_URL, {
        path: "/socket",
        addTrailingSlash: false,
        transports: ["polling", "websocket"],
        reconnection: true,
        reconnectionAttempts: 10,
        reconnectionDelay: 1000,
        timeout: 10000,
        auth: token ? { token } : {},
      });
      setSocket(socketInstance);

      socketInstance.on("connect", () => {
        setIsConnected(true);
      });

      socketInstance.on("disconnect", () => {
        setIsConnected(false);
      });

      socketInstance.on("connect_error", (err: Error & { message?: string; description?: string }) => {
        setIsConnected(false);
        const msg = err?.message || err?.description || String(err);
        console.warn("[Socket] Ошибка подключения к", SOCKET_URL, "—", msg);
      });
    };

    // Всегда вызываем connect сразу (не ждём fetch), иначе при зависании /api/auth/token connect не вызовется
    const token = getBackendToken();
    connect(token ?? null);

    // Если токена не было — пробуем взять из cookie и переподключиться с ним
    if (!token) {
      fetch("/api/auth/token")
        .then((r) => r.json())
        .then((data) => {
          const t = data?.token ?? null;
          if (t) {
            setBackendToken(t);
            connect(t);
          }
        })
        .catch(() => {});
    }

    return () => {
      if (socketInstance) {
        socketInstance.removeAllListeners();
        socketInstance.disconnect();
      }
    };
  }, []);

  return (
    <SocketContext.Provider value={{ socket, isConnected }}>
      {children}
    </SocketContext.Provider>
  );
};
