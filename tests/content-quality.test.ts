import test from "node:test";
import assert from "node:assert/strict";
import { articleWordCount, editorialWordCount, isSubstantialNews } from "../src/lib/content-quality.ts";
import type { News } from "../src/lib/data.ts";

const news = (overrides: Partial<News> = {}): News => ({
  id: "1",
  title: "Título",
  summary: "Resumo",
  category: "Política",
  source: "Fonte",
  sourceUrl: "https://example.com/noticia",
  date: "Hoje",
  content: Array.from({ length: 300 }, (_, index) => `palavra${index}`).join(" "),
  explain: [
    { position: 1, title: "O que aconteceu", description: "Descrição" },
    { position: 2, title: "Por que importa", description: "Descrição" },
    { position: 3, title: "O que acontece agora", description: "Descrição" },
  ],
  ...overrides,
});

test("conta palavras ignorando espaços extras", () => {
  assert.equal(articleWordCount("  uma   duas\ntrês  "), 3);
});

test("considera o conjunto editorial visível da notícia", () => {
  const item = news({
    content: Array.from({ length: 210 }, () => "texto").join(" "),
    summary: Array.from({ length: 30 }, () => "resumo").join(" "),
    explain: [1, 2, 3].map((position) => ({
      position,
      title: "Contexto",
      description: Array.from({ length: 20 }, () => "explicação").join(" "),
    })),
  });
  assert.equal(editorialWordCount(item), 303);
  assert.equal(isSubstantialNews(item), true);
});

test("libera apenas notícia com texto, fonte e explicações suficientes", () => {
  assert.equal(isSubstantialNews(news()), true);
  assert.equal(isSubstantialNews(news({ content: "texto curto", summary: "curto", summaryAI: "", explain: news().explain?.map(item => ({ ...item, description: "curta" })) })), false);
  assert.equal(isSubstantialNews(news({ sourceUrl: undefined })), false);
  assert.equal(isSubstantialNews(news({ explain: [] })), false);
});
