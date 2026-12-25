import type { Metadata } from "next";
import Link from "next/link";
import { ArrowLeft, ArrowRight, ExternalLink, History } from "lucide-react";
import { notFound } from "next/navigation";
import { ArticleContent } from "@/components/article-content";
import { NewsQuestionPanel } from "@/components/news-question-panel";
import { NewsTimeline } from "@/components/news-timeline";
import { SafeAvatar } from "@/components/safe-avatar";
import { PageShell } from "@/components/ui";
import { getNewsById } from "@/lib/data";
import { articlePresentation, isSubstantialNews } from "@/lib/content-quality";

const base = (process.env.NEXT_PUBLIC_SITE_URL || "https://usecapivara.com.br").replace(/\/$/, "");
const isoDate = (value?: string) => {
  if (!value) return undefined;
  const parsed = new Date(value);
  return Number.isNaN(parsed.valueOf()) ? undefined : parsed.toISOString();
};

export async function generateMetadata({ params }: { params: Promise<{ id: string }> }): Promise<Metadata> {
  const { id } = await params;
  try {
    const news = await getNewsById(id);
    const canonical = `/noticias/${encodeURIComponent(id)}`;
    const publishedTime = isoDate(news.publishedAt);
    const substantial = isSubstantialNews(news);
    return {
      title: news.title,
      description: news.summary,
      alternates: { canonical },
      robots: substantial ? undefined : { index: false, follow: true },
      openGraph: { type: "article", url: canonical, title: news.title, description: news.summary, publishedTime, images: news.image ? [{ url: news.image, alt: news.title }] : [] },
      twitter: { card: "summary_large_image", title: news.title, description: news.summary, images: news.image ? [news.image] : [] },
    };
  } catch {
    return { title: "Notícia não encontrada", robots: { index: false, follow: false } };
  }
}

export default async function Detail({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  if (!id) notFound();
  const news = await getNewsById(id).catch(() => notFound());
  const feedId = Number(id);
  const validFeedId = Number.isInteger(feedId) && feedId > 0;
  const canonical = `${base}/noticias/${encodeURIComponent(id)}`;
  const publishedTime = isoDate(news.publishedAt);
  const substantial = isSubstantialNews(news);
  const {content, imageCredit, explanation} = articlePresentation(news);
  const structuredData = {
    "@context": "https://schema.org",
    "@type": "NewsArticle",
    headline: news.title,
    description: news.summary,
    url: canonical,
    mainEntityOfPage: { "@type": "WebPage", "@id": canonical },
    inLanguage: "pt-BR",
    articleSection: news.category,
    author: { "@type": "Organization", name: "Capivara", url: base },
    publisher: { "@type": "Organization", name: "Capivara", url: base },
    ...(news.image ? { image: [news.image] } : {}),
    ...(publishedTime ? { datePublished: publishedTime, dateModified: publishedTime } : {}),
    ...(news.sourceUrl ? { isBasedOn: news.sourceUrl, citation: news.sourceUrl } : {}),
  };

  return (
    <PageShell monetizable={substantial}>
      {substantial && <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(structuredData).replace(/</g, "\\u003c") }} />}
      <article className="news-detail-editorial">
        <header className="wrap news-detail-header">
          <Link className="article-back" href="/noticias"><ArrowLeft size={16} /> Todas as notícias</Link>
          <div className="news-detail-title-grid">
            <div>
              <div className="detail-meta">
                <span className="tag">{news.category}</span>
                <span>{news.date}</span>
                {Boolean(news.timeline?.length) && (
                  <a href="#linha-do-tempo"><History size={15} aria-hidden="true" /> Linha do tempo</a>
                )}
              </div>
              <h1>{news.title}</h1>
              <p>{news.summary}</p>
            </div>

          </div>
        </header>

        {news.image && <figure className="wrap news-detail-media"><div style={{ backgroundImage: `url(${JSON.stringify(news.image)})` }} />{imageCredit && <figcaption>{imageCredit}</figcaption>}</figure>}

        {Boolean(news.mentionedPoliticians?.length) && <section className="wrap mentioned-politicians news-detail-politicians" aria-labelledby="mentioned-politicians-title">
          <div className="mentioned-politicians-heading"><span>PERFIS RELACIONADOS</span><h2 id="mentioned-politicians-title">Políticos mencionados</h2></div>
          <div className="mentioned-politicians-list">{news.mentionedPoliticians!.map((politician) => <Link href={`/politicos/${politician.id}`} className="mentioned-politician" key={politician.id}>
            <SafeAvatar src={politician.image} initials={politician.initials} className="mentioned-politician-avatar" />
            <span className="mentioned-politician-copy"><strong>{politician.name}</strong><span><b>{politician.party}</b></span>{politician.role && <small>{politician.role}</small>}</span>
            <span className="mentioned-politician-arrow" aria-hidden="true"><ArrowRight size={16} /></span>
          </Link>)}</div>
        </section>}

        <div className="wrap news-detail-reading">
          <div className="article news-detail-article">
            {content && <section className="article-content"><span className="news-detail-section-label">A NOTÍCIA</span><ArticleContent content={content} /></section>}
            {!news.image && imageCredit && <small>{imageCredit}</small>}

            <NewsTimeline events={news.timeline} />

            {(explanation || Boolean(news.explain?.length)) && (
              <section className="capivara-explains" aria-labelledby="explainer-title">
                <h2 id="explainer-title">Capivara <span>explica</span></h2>
                {explanation && <p>{explanation}</p>}
                {news.explain?.map((item) => (
                  <div className="explain-item" key={`${item.position}-${item.title}`}>
                    <h3>{item.title}</h3>
                    {item.description && <p>{item.description}</p>}
                  </div>
                ))}
              </section>
            )}

            {validFeedId && <NewsQuestionPanel feedId={feedId} />}

            <div className="news-references">
              {news.sourceUrl && <a href={news.sourceUrl} target="_blank" rel="noopener noreferrer">Consultar publicação original <ExternalLink size={14} /></a>}
              <Link href="/uso-de-ia">Como usamos IA</Link>
              <Link href="/contato">Sugerir correção</Link>
            </div>

            <nav className="article-next"><div><small>CONTINUE NO CAPIVARA WEB</small><h2>Mais notícias, mais contexto.</h2><p>Acompanhe as últimas atualizações diretamente pelo navegador, em qualquer dispositivo.</p></div><Link className="button" href="/noticias">Ver últimas notícias</Link></nav>
          </div>
        </div>
      </article>
    </PageShell>
  );
}
