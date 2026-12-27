"use client";

import {
  useEffect,
  useState,
  type FormEvent,
  type ComponentProps,
} from "react";
import Link from "next/link";
import { API } from "@/lib/data";
import type { GroupedVotesPage, VotersPage } from "@/lib/representatives";
import { votingPath } from "@/lib/voting-query";
import { useSearchParams } from "next/navigation";

// These controls only change search params. Next syncs useSearchParams with
// the History API, so filters and pagination need no server component request.
export function VotingFilterLink({
  href,
  ...props
}: Omit<ComponentProps<typeof Link>, "href"> & { href: string }) {
  return (
    <Link
      {...props}
      href={href}
      prefetch={false}
      onNavigate={(event) => {
        event.preventDefault();
        window.history.pushState(null, "", href);
        window.scrollTo(0, 0);
      }}
    />
  );
}

export function submitVotingFilter(event: FormEvent<HTMLFormElement>) {
  event.preventDefault();
  const params = new URLSearchParams();
  for (const [key, value] of new FormData(event.currentTarget)) {
    if (typeof value === "string" && value.trim())
      params.set(key, value.trim());
  }
  window.history.pushState(null, "", location.pathname + "?" + params);
  window.scrollTo(0, 0);
}

type Page = GroupedVotesPage | VotersPage;
type Result = { path: string; page: Page | null };
const recent = new Map<string, { page: Page; expires: number }>();

export function useVotingPage(candidateId?: string) {
  const query = useSearchParams();
  const path = votingPath(query, candidateId);
  const [result, setResult] = useState<Result>();
  const [attempt, reload] = useState(0);
  useEffect(() => {
    if (!path) return;
    const cached = recent.get(path);
    if (cached && cached.expires > Date.now()) {
      setResult({ path, page: cached.page });
      return;
    }
    const controller = new AbortController();
    const timeout = setTimeout(() => controller.abort(), 15000);
    let active = true;
    async function load(key: string) {
      try {
        const params = new URLSearchParams(key.split("?")[1]);
        if (candidateId) params.set("candidateId", candidateId);
        const url =
          location.origin === "https://usecapivara.com.br"
            ? API + key
            : `/api/voting?${params}`;
        const response = await fetch(url, {
          signal: controller.signal,
          credentials: "omit",
        });
        if (!response.ok) throw new Error("Votações indisponíveis");
        const page: Page = await response.json();
        if (
          !Array.isArray(page?.items) ||
          (candidateId
            ? !("politician" in page && page.politician)
            : !("parties" in page && Array.isArray(page.parties)))
        )
          throw new Error("Resposta inválida");
        if (!active) return;
        recent.delete(key);
        if (recent.size >= 8) recent.delete(recent.keys().next().value!);
        recent.set(key, { page, expires: Date.now() + 300000 });
        setResult({ path: key, page });
      } catch {
        if (active) setResult({ path: key, page: null });
      } finally {
        clearTimeout(timeout);
      }
    }
    load(path);
    return () => {
      active = false;
      clearTimeout(timeout);
      controller.abort();
    };
  }, [path, candidateId, attempt]);
  const page = !path ? null : result?.path === path ? result.page : undefined;
  return {
    query,
    page,
    retry: () => {
      setResult(undefined);
      reload((n) => n + 1);
    },
  };
}

export function VotingStatus({ retry }: { retry?: () => void }) {
  return (
    <section className="wrap empty-state" role="status" aria-live="polite">
      {retry ? (
        <>
          <p>Não foi possível carregar as votações.</p>
          <button type="button" className="button" onClick={retry}>
            Tentar novamente
          </button>
        </>
      ) : (
        <p>Carregando votações…</p>
      )}
    </section>
  );
}
