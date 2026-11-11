import type { News } from "@/lib/data";

const MIN_ARTICLE_WORDS = 300;
const MIN_EXPLAIN_ITEMS = 3;

export const articleWordCount = (content?: string) =>
  content?.trim() ? content.trim().split(/\s+/u).length : 0;

/** Counts every editorial block rendered in the article, without counting UI labels. */
export const editorialWordCount = (news: News) =>
  articleWordCount(
    [
      news.content,
      news.summary,
      news.summaryAI,
      ...(news.explain ?? []).flatMap((item) => [item.title, item.description]),
    ]
      .filter(Boolean)
      .join(" "),
  );

/**
 * Conservative eligibility gate for search indexing and advertising.
 * It does not judge editorial quality; it prevents clearly thin records from
 * being presented as complete publisher content.
 */
export function isSubstantialNews(news: News) {
  return Boolean(
    news.sourceUrl &&
      editorialWordCount(news) >= MIN_ARTICLE_WORDS &&
      (news.explain?.length ?? 0) >= MIN_EXPLAIN_ITEMS,
  );
}

