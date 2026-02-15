import { useEffect, useState } from "react";
import { toast } from "sonner";
import { jwtDecode, type JwtPayload } from "jwt-decode";

import { createViewerToken } from "@/lib/backend-api";

export const useViewerToken = (hostUserId: number) => {
  const [token, setToken] = useState("");
  const [name, setName] = useState("");
  const [identity, setIdentity] = useState("");

  useEffect(() => {
    const createToken = async () => {
      try {
        const response = await createViewerToken(hostUserId);
        setToken(response.token);

        const decodedToken = jwtDecode(response.token) as JwtPayload & {
          name?: string;
          sub?: string;
          video?: { name?: string };
        };
        // LiveKit puts identity in "sub", name can be top-level or in video grant
        const tokenIdentity = decodedToken?.sub ?? decodedToken?.jti;
        const tokenName =
          decodedToken?.name ?? (decodedToken?.video as { name?: string })?.name;

        setIdentity(tokenIdentity || `viewer-${Date.now()}`);
        setName(tokenName || "Viewer");
      } catch (e) {
        console.error("Failed to create token:", e);
        toast.error("Failed to connect to stream");
      }
    };

    createToken();
  }, [hostUserId]);

  return { token, name, identity };
};
