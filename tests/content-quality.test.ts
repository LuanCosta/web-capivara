import test from "node:test";
import assert from "node:assert/strict";
import {
  articlePresentation,
  articleWordCount,
  editorialWordCount,
  isSubstantialNews,
} from "../src/lib/content-quality.ts";
import type { News } from "../src/lib/data.ts";

const news = (overrides: Partial<News> = {}): News => ({
  id: "1",
  title: "Título",
  summary: "Resumo",
  category: "Política",
  source: "Fonte",
  sourceUrl: "https://example.com/noticia",
  date: "Hoje",
  content: Array.from({ length: 300 }, (_, index) => `palavra${index}`).join(
    " ",
  ),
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
  assert.equal(
    isSubstantialNews(
      news({
        content: "texto curto",
        summary: "curto",
        summaryAI: "",
        explain: news().explain?.map((item) => ({
          ...item,
          description: "curta",
        })),
      }),
    ),
    false,
  );
  assert.equal(isSubstantialNews(news({ sourceUrl: undefined })), false);
  assert.equal(isSubstantialNews(news({ explain: [] })), false);
});

test("um resumo repetido não aparece nem libera anúncios por contagem dupla", () => {
  const item = news({
    content: Array(280).fill("texto").join(" "),
    summary: "A votação está marcada para quinta",
    summaryAI: "  **A VOTAÇÃO**  está marcada para quinta. ",
  });
  assert.equal(articlePresentation(item).explanation, undefined);
  assert.equal(
    editorialWordCount(item),
    editorialWordCount({ ...item, summaryAI: "" }),
  );
  assert.equal(isSubstantialNews(item), false);
  assert.equal(
    isSubstantialNews({
      ...item,
      summaryAI: "A pauta pode mudar com a apresentação de novas emendas.",
    }),
    true,
  );
});

test("preserva uma ressalva relevante e suprime a repetição de um parágrafo ou impacto", () => {
  const item = news({
    content: "Primeiro parágrafo.\n\nSegundo.",
    summaryAI: "Primeiro parágrafo!",
  });
  assert.equal(articlePresentation(item).explanation, undefined);
  assert.equal(
    articlePresentation({ ...item, summaryAI: "Descrição" }).explanation,
    undefined,
  );
  assert.equal(
    articlePresentation({
      ...item,
      summaryAI: "Primeiro parágrafo. Há uma exceção.",
    }).explanation,
    "Primeiro parágrafo. Há uma exceção.",
  );
});

test("mantém crédito e não altera os dados originais ao retirar o rodapé redundante", () => {
  const item = news({
    source: "G1",
    content: "Fato.\n\n*Informações: g1. Foto de arquivo: Agência Brasil.*",
  });
  const view = articlePresentation(item);
  assert.equal(view.content, "Fato.");
  assert.equal(view.imageCredit, "Foto de arquivo: Agência Brasil.");
  assert.equal(
    articlePresentation({ ...item, sourceUrl: undefined }).content,
    item.content,
  );
  for (const content of [
    "Fato.\n\n*Informações: G1 e Agência Senado. Imagem: Autor.*",
    "Segundo o G1, há uma exceção.",
    "Fato.\n\n*Informações: G1. Outro dado importante.*",
  ]) {
    assert.equal(articlePresentation({ ...item, content }).content, content);
  }
});

test("reconhece UOL Política sem descartar atribuições a outros veículos", () => {
  const item = news({
    source: "UOL Política",
    content: "Texto.\n\n*Informações: UOL. Foto de arquivo: Autor.*",
  });
  assert.equal(articlePresentation(item).content, "Texto.");
  assert.equal(articlePresentation(item).imageCredit, "Foto de arquivo: Autor.");
  const content = "Texto.\n\n*Informações: UOL e CNN Brasil. Foto: Autor.*";
  assert.equal(articlePresentation({ ...item, content }).content, content);
});
