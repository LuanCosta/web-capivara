import test from "node:test";
import assert from "node:assert/strict";
import { getHomeTrending } from "../src/lib/trending-discovery.ts";

test("a home preserva a janela, a ordem e os empates do radar oficial sem enviar as matérias", async (t) => {
  const response = {
    calculatedAt: "2026-12-24T10:00:00Z",
    stale: true,
    windowHours: 12,
    topics: ["Saúde", "Congresso", "Governo", "Educação", "Turismo"].map(
      (title, i) => ({
        key: String(i),
        title,
        mentions24h: 7 - i,
        news: [{ title: "Conteúdo" }],
      }),
    ),
    politicians: [58, 16, 37].map((candidateId) => ({
      candidateId,
      nome: "Maria Silva",
      partido: "ABC",
      mentions24h: 2,
      news: [],
    })),
  };
  const fetchMock = t.mock.method(globalThis, "fetch", async () =>
    Response.json(response),
  );
  const result = await getHomeTrending();
  assert.equal(fetchMock.mock.calls.length, 1);
  assert.equal(
    fetchMock.mock.calls[0].arguments[0],
    "https://bff-capivara.fly.dev/api/trending/discovery",
  );
  assert.equal(result.windowHours, 12);
  assert.equal(result.stale, true);
  assert.deepEqual(
    result.topics.map((t) => t.title),
    ["Saúde", "Congresso", "Governo", "Educação"],
  );
  assert.equal(result.topics[0].mentions24h, 7);
  assert.deepEqual(
    result.politicians.map((p) => p.id),
    ["58", "16", "37"],
  );
  assert.equal(result.politicians[1].initials, "MS");
  assert.equal(result.politicians[1].mentions, 2);
  assert.ok(
    !("news" in result.topics[0]) && !("news" in result.politicians[0]),
  );
});
test("radar vazio ou indisponível nunca é preenchido com presidenciáveis de exemplo", async (t) => {
  const mock = t.mock.method(globalThis, "fetch", async () =>
    Response.json({
      topics: [],
      politicians: [],
      windowHours: 24,
      stale: false,
    }),
  );
  const result = await getHomeTrending();
  assert.deepEqual(result.topics, []);
  assert.deepEqual(result.politicians, []);
  mock.mock.mockImplementation(async () => new Response(null, { status: 503 }));
  await assert.rejects(getHomeTrending(), /API 503/);
});
