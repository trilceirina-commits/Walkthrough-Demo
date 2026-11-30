import { useQuery, useQueryClient } from "@tanstack/react-query";

export type AccessStatus =
  | { signedIn: false }
  | { signedIn: true; label: string; expiresAt: string; aiDraftsRemaining: number };

const basePath = import.meta.env.BASE_URL.replace(/\/$/, "");
export const ACCESS_QUERY_KEY = ["access-me"];

export function useAccess() {
  return useQuery<AccessStatus>({
    queryKey: ACCESS_QUERY_KEY,
    queryFn: async () => {
      const res = await fetch(`${basePath}/api/access/me`, { credentials: "include" });
      if (!res.ok) throw new Error("Could not check your access code.");
      return res.json();
    },
    staleTime: 30_000,
  });
}

export function useSignOut() {
  const queryClient = useQueryClient();
  return async () => {
    await fetch(`${basePath}/api/access/sign-out`, { method: "POST", credentials: "include" }).catch(() => undefined);
    queryClient.clear();
    window.location.href = `${basePath}/walkthrough-tool`;
  };
}
