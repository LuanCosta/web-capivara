import Link from "next/link";
import type { Metadata } from "next";
import { ArrowLeft, ArrowRight } from "lucide-react";
import { notFound } from "next/navigation";
import { getNewsPage } from "@/lib/data";
import { PageShell } from "@/components/ui";
import { NewsFilter } from "@/components/news-filter";
import { WhileAway } from "@/components/while-away";

export const revalidate = 300;

const validCursor = (cursor: string | null) =>
  cursor === null ||
  (cursor.length <= 512 && /^[A-Za-z0-9_-]+={0,2}$/.test(cursor));

export async function generateMetadata({
  searchParams,
}: {
  searchParams: Promise<{ cursor?: string }>;
}): Promise<Metadata> {
  const cursor = (await searchParams).cursor ?? null;
  return {
    title: "Notícias",
    description:
      "Notícias políticas recentes, organizadas e explicadas pelo Capivara.",
    alternates: { canonical: "/noticias" },
    robots: cursor ? { index: false, follow: true } : undefined,
  };
}

export default async function Noticias({
  searchParams,
}: {
  searchParams: Promise<{ cursor?: string }>;
}) {
  const cursor = (await searchParams).cursor ?? null;
  if (!validCursor(cursor)) notFound();
  const page = await getNewsPage(cursor, 10);
  const nextHref = page.nextCursor
    ? `/noticias?cursor=${encodeURIComponent(page.nextCursor)}`
    : null;

  return (
    <PageShell>
      <section className="wrap page-hero">
        <span className="kicker">FEED DO CAPIVARA</span>
        <h1>Notícias</h1>
        <p>
          Busque por assunto, fonte ou palavra-chave nas notícias carregadas.
        </p>
      </section>
      <div className="wrap">
        <WhileAway news={page.items} />
      </div>
      <section className="wrap news-archive">
        <NewsFilter initialPage={page} initialCursor={cursor} />
        <nav className="news-pagination" aria-label="Paginação de notícias">
          {cursor && (
            <Link href="/noticias">
              <ArrowLeft size={16} /> Notícias mais recentes
            </Link>
          )}
          {nextHref && (
            <Link href={nextHref}>
              Próxima página <ArrowRight size={16} />
            </Link>
          )}
        </nav>
      </section>
    </PageShell>
  );
}
