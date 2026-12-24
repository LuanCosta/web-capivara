import type { News } from "@/lib/data";

const MIN_ARTICLE_WORDS = 300;
const MIN_EXPLAIN_ITEMS = 3;

export const articleWordCount = (content?: string) =>
  content?.trim() ? content.trim().split(/\s+/u).length : 0;

function comparisonKey(value?: string) {
  return (value ?? "")
    .normalize("NFC")
    .toLocaleLowerCase("pt-BR")
    .replace(/[*_`]/gu, "")
    .replace(/\s+/gu, " ")
    .trim()
    .replace(/[.!?…]+$/u, "");
}

function publisherKey(value: string) {
  const key = comparisonKey(value);
  return key === "uol política" ? "uol" : key;
}

// Older posts ended with "*Informações: <veículo>. Foto ...*".
// Only drop an exact repeat of the linked source. Keep other attributions intact.
export function articlePresentation(news: News) {
  const raw = news.content?.trim() ?? "";
  const footer =
    /(?:^|\r?\n\r?\n)\*Informações:\s*([^.*\r\n]+)\.(?:[ \t]+((?:Foto|Imagem)\b[^*\r\n]*))?\*$/iu.exec(
      raw,
    );
  const redundant =
    footer &&
    news.sourceUrl &&
    news.source &&
    publisherKey(footer[1]) === publisherKey(news.source);
  const content = redundant ? raw.slice(0, footer.index).trimEnd() : raw;
  const imageCredit = redundant ? footer[2]?.trim() : undefined;

  const key = comparisonKey(news.summaryAI);
  const repeated =
    !key ||
    key === comparisonKey(news.summary) ||
    key === comparisonKey(news.title) ||
    news.explain?.some((item) => key === comparisonKey(item.description)) ||
    content
      .split(/\r?\n\s*\r?\n/u)
      .some((block) => key === comparisonKey(block));

  return {
    content,
    imageCredit,
    explanation: repeated ? undefined : news.summaryAI?.trim(),
  };
}

export function editorialWordCount(news: News) {
  const { content, explanation } = articlePresentation(news);
  return articleWordCount(
    [
      content,
      news.summary,
      explanation,
      ...(news.explain ?? []).flatMap((item) => [item.title, item.description]),
    ]
      .filter(Boolean)
      .join(" "),
  );
}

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
