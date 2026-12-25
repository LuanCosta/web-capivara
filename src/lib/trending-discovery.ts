import { API } from "./data.ts";
export type DiscoveryNews = {
  id: string;
  title: string;
  source: string;
  link: string;
  publishedAt?: string;
  description?: string;
  sourceUrl?: string;
};
export type DiscoveryTopic = {
  key: string;
  title: string;
  mentions24h: number;
  news: DiscoveryNews[];
};
export type DiscoveryPolitician = {
  candidateId: number;
  nome: string;
  partido: string;
  imagem?: string;
  mentions24h: number;
  news: DiscoveryNews[];
};
export type TrendingDiscovery = {
  calculatedAt: string;
  stale: boolean;
  metric: string;
  windowHours: number;
  topics: DiscoveryTopic[];
  politicians: DiscoveryPolitician[];
};
export async function getTrendingDiscovery(): Promise<TrendingDiscovery> {
  const response = await fetch(`${API}/trending/discovery`, {
    next: { revalidate: 300 },
  });
  if (!response.ok) throw new Error(`API ${response.status}`);
  return response.json();
}
export const discoveryDate = (value?: string) => {
  if (!value) return "horário indisponível";
  const date = new Date(value);
  return Number.isNaN(date.valueOf())
    ? "horário indisponível"
    : new Intl.DateTimeFormat("pt-BR", {
        dateStyle: "short",
        timeStyle: "short",
      }).format(date);
};

// The home page only needs the leaders, not the articles behind every entry.
export async function getHomeTrending() {
  const { calculatedAt, windowHours, stale, topics, politicians } =
    await getTrendingDiscovery();
  return {
    calculatedAt,
    windowHours,
    stale,
    topics: topics
      .slice(0, 4)
      .map(({ key, title, mentions24h }) => ({ key, title, mentions24h })),
    politicians: politicians
      .slice(0, 4)
      .map(({ candidateId, nome, partido, imagem, mentions24h }) => ({
        id: String(candidateId),
        name: nome,
        party: partido,
        initials: nome
          .trim()
          .split(/\s+/)
          .slice(0, 2)
          .map((part) => part[0])
          .join("")
          .toUpperCase(),
        image: imagem?.replace(/^http:/i, "https:"),
        mentions: mentions24h,
        role: `Menções nas últimas ${windowHours}h`,
      })),
  };
}
export type HomeRanking = Awaited<ReturnType<typeof getHomeTrending>>;
