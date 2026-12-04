import { useQuery } from "@tanstack/react-query";

export type LanguageMode = "plain" | "explicit";

const basePath = import.meta.env.BASE_URL.replace(/\/$/, "");

/** The district's language mode, set on the server. Plain until it loads. */
export function useLanguageMode(): LanguageMode {
  const { data } = useQuery<{ languageMode: LanguageMode }>({
    queryKey: ["settings"],
    queryFn: async () => {
      const res = await fetch(`${basePath}/api/settings`);
      if (!res.ok) throw new Error("Could not load settings.");
      return res.json();
    },
    staleTime: Infinity,
  });
  return data?.languageMode === "explicit" ? "explicit" : "plain";
}
