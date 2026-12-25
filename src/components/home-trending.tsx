"use client";

import Link from "next/link";
import { ArrowRight, TrendingUp } from "lucide-react";
import { useEffect, useState } from "react";
import type { HomeRanking } from "@/lib/trending-discovery";
import { SafeAvatar } from "./safe-avatar";

function Count({ value }: { value: number }) {
  return (
    <span className="mentions">
      {value}
      <small>{value === 1 ? "notícia" : "notícias"}</small>
    </span>
  );
}

export function HomeTrending({
  initialTrending,
}: {
  initialTrending: HomeRanking | null;
}) {
  const [ranking, setRanking] = useState(initialTrending);
  const [selected, setSelected] = useState<"topics" | "politicians">("topics");

  useEffect(() => {
    const controller = new AbortController();
    fetch("/api/trending?view=home", { signal: controller.signal })
      .then(async (response) => {
        if (!response.ok) return;
        const next: HomeRanking = await response.json();
        setRanking((current) =>
          !current ||
          Date.parse(next.calculatedAt) >= Date.parse(current.calculatedAt)
            ? next
            : current,
        );
      })
      .catch((error) => {
        if (error.name !== "AbortError")
          console.error("[home-trending]", error);
      });
    return () => controller.abort();
  }, []);

  const topics = ranking?.topics ?? [];
  const people = ranking?.politicians ?? [];
  const showTopics =
    topics.length > 0 && (!people.length || selected === "topics");
  const max = Math.max(1, ...topics.map((topic) => topic.mentions24h));

  return (
    <section className="pulse" aria-label="Em alta">
      <div className="pulse-title">
        <h2>
          <TrendingUp />
          Em alta
        </h2>
        {ranking && (
          <span>
            {ranking.stale
              ? "Atualização atrasada"
              : `Últimas ${ranking.windowHours}h`}
          </span>
        )}
      </div>
      {topics.length > 0 && people.length > 0 && (
        <div className="pulse-switch" role="group" aria-label="Ranking em alta">
          <button
            type="button"
            aria-pressed={showTopics}
            onClick={() => setSelected("topics")}
          >
            Assuntos
          </button>
          <button
            type="button"
            aria-pressed={!showTopics}
            onClick={() => setSelected("politicians")}
          >
            Políticos
          </button>
        </div>
      )}
      {showTopics ? (
        <ol aria-label="Assuntos em destaque">
          {topics.map((topic, i) => (
            <li key={topic.key}>
              <Link href={`/em-alta#assunto-${encodeURIComponent(topic.key)}`}>
                <b>{i + 1}</b>
                <span className="pulse-topic">
                  <strong>{topic.title}</strong>
                  <span aria-hidden="true">
                    <i
                      style={{ width: `${(topic.mentions24h / max) * 100}%` }}
                    />
                  </span>
                </span>
                <Count value={topic.mentions24h} />
              </Link>
            </li>
          ))}
        </ol>
      ) : people.length ? (
        <ol aria-label="Políticos mais mencionados">
          {people.map((p, i) => (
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
                <Count value={p.mentions} />
              </Link>
            </li>
          ))}
        </ol>
      ) : (
        <p className="pulse-status">
          {ranking
            ? "Sem notícias monitoradas neste período."
            : "Radar temporariamente indisponível."}
        </p>
      )}
      <Link
        className="more-link"
        href={!showTopics && people.length ? "/em-alta#politicos" : "/em-alta"}
      >
        Ver ranking completo <ArrowRight size={16} />
      </Link>
    </section>
  );
}
