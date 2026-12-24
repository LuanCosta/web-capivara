"use client";

import Link from "next/link";
import { ArrowRight, TrendingUp } from "lucide-react";
import { useEffect, useState } from "react";
import type { Politician } from "@/lib/data";
import { SafeAvatar } from "./safe-avatar";

export function HomeTrending({
  initialTrending,
}: {
  initialTrending: Politician[];
}) {
  const [trending, setTrending] = useState(initialTrending);
  useEffect(() => {
    const controller = new AbortController();
    fetch("/api/trending", {
      signal: controller.signal,
      headers: { accept: "application/json" },
    })
      .then(async (response) =>
        response.ok
          ? (response.json() as Promise<Politician[]>)
          : Promise.reject(new Error(`Trending ${response.status}`)),
      )
      .then((items) => {
        if (items.length) setTrending(items);
      })
      .catch((error) => {
        if (error?.name !== "AbortError")
          console.error(
            "[home-trending] Não foi possível atualizar o ranking.",
            error,
          );
      });
    return () => controller.abort();
  }, []);
  return (
    <section className="pulse">
      <div className="pulse-title">
        <h2>
          <TrendingUp />
          Em alta
        </h2>
        <span>Últimas 24h</span>
      </div>
      <ol>
        {trending.slice(0, 4).map((p, i) => (
          <li key={p.id}>
            <Link href={`/politicos/${p.id}`}>
              <b>{i + 1}</b>
              <SafeAvatar
                src={p.image}
                initials={p.initials}
                className="portrait"
              />
              <span>
                <strong>{p.name}</strong>
                <small>{p.party}</small>
              </span>
              {p.mentions != null && (
                <span className="mentions">
                  {p.mentions}
                  <small>{p.mentions === 1 ? "menção" : "menções"}</small>
                </span>
              )}
            </Link>
          </li>
        ))}
      </ol>
      {!trending.length && <p>Sem menções disponíveis neste período.</p>}
      <Link className="more-link" href="/em-alta">
        Ver ranking completo <ArrowRight size={16} />
      </Link>
    </section>
  );
}
