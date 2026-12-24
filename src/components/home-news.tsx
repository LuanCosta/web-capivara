"use client";

import { NewsPhoto } from "./news-photo";
import Link from "next/link";
import {
  ArrowRight,
  ChevronLeft,
  ChevronRight,
  Clock,
  Newspaper,
} from "lucide-react";
import { useEffect, useState, type ReactNode } from "react";
import type { News, NewsPage } from "@/lib/data";
import { NewsCard } from "@/components/ui";

export function HomeNews({
  initialNews,
  sidebar,
}: {
  initialNews: News[];
  sidebar: ReactNode;
}) {
  const [news, setNews] = useState(initialNews);

  useEffect(() => {
    const controller = new AbortController();
    fetch("/api/feed", {
      cache: "no-store",
      signal: controller.signal,
      headers: { accept: "application/json" },
    })
      .then(async (response) =>
        response.ok
          ? (response.json() as Promise<NewsPage>)
          : Promise.reject(new Error(`Feed ${response.status}`)),
      )
      .then((page) => {
        if (!page.unavailable && page.items.length) setNews(page.items);
      })
      .catch((error) => {
        if (error?.name !== "AbortError")
          console.error(
            "[home-feed] Não foi possível atualizar as notícias.",
            error,
          );
      });
    return () => controller.abort();
  }, []);

  const [selected, setSelected] = useState<string>();
  const stories = news.slice(0, 4);
  const index = Math.max(
    0,
    stories.findIndex((item) => item.id === selected),
  );
  const main = stories[index];
  function step(delta: number) {
    setSelected(stories[(index + delta + stories.length) % stories.length].id);
  }

  return (
    <div className="wrap front">
      <div className="front-lead">
        {main ? (
          <section
            className="spotlight"
            aria-label="Notícias em destaque"
            aria-roledescription="carrossel"
          >
            <Link
              href={`/noticias/${main.id}`}
              className="spotlight-link"
              aria-live="polite"
            >
              <NewsPhoto key={main.id} src={main.image} priority />
              <span className="lead-badge">Destaque</span>
              <div className="spotlight-copy">
                <span className="beat">{main.category}</span>
                <h1>{main.title}</h1>
                <div className="byline">
                  {main.source}
                  <Clock size={14} />
                  {main.date}
                </div>
              </div>
            </Link>
            {stories.length > 1 && (
              <div className="spotlight-controls">
                <div>
                  {stories.map((item, i) => (
                    <button
                      key={item.id}
                      type="button"
                      aria-label={`Destaque ${i + 1}: ${item.title}`}
                      aria-pressed={index === i}
                      onClick={() => setSelected(item.id)}
                    />
                  ))}
                </div>
                <button
                  type="button"
                  aria-label="Destaque anterior"
                  onClick={() => step(-1)}
                >
                  <ChevronLeft />
                </button>
                <button
                  type="button"
                  aria-label="Próximo destaque"
                  onClick={() => step(1)}
                >
                  <ChevronRight />
                </button>
              </div>
            )}
          </section>
        ) : (
          <div className="empty-state">
            <h1>Notícias indisponíveis</h1>
            <Link href="/noticias">Consultar o feed novamente</Link>
          </div>
        )}
        <aside className="front-rail">{sidebar}</aside>
      </div>
      {news.length > 1 && (
        <section className="recent">
          <div className="recent-title">
            <h2>
              <Newspaper />
              Últimas notícias
            </h2>
            <Link className="more-link" href="/noticias">
              Ver todas <ArrowRight size={16} />
            </Link>
          </div>
          <div className="latest-grid">
            {news.slice(1, 7).map((item) => (
              <NewsCard item={item} key={item.id} />
            ))}
          </div>
        </section>
      )}
    </div>
  );
}
