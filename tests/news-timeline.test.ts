import test from "node:test";
import assert from "node:assert/strict";
import { getNewsById } from "../src/lib/data.ts";
import { newsTimeline, timelineDate } from "../src/lib/news-timeline.ts";

test("o detalhe aproveita os eventos da mesma resposta na ordem editorial", async (t) => {
  const request = t.mock.method(globalThis, "fetch", async () =>
    Response.json({
      id: 1764,
      titulo: "Notícia",
      feed_timeline: [
        { position: 2, time: "10/12/2026", title: "Segundo evento" },
        {
          position: "1",
          time: "Setembro",
          title: " Primeiro evento ",
          description: " Contexto. ",
        },
        { position: 3, time: "24/12/2026", title: "Terceiro evento" },
      ],
    }),
  );
  const { timeline } = await getNewsById("1764");
  assert.equal(request.mock.calls.length, 1);
  assert.deepEqual(
    timeline?.map((e) => e.title),
    ["Primeiro evento", "Segundo evento", "Terceiro evento"],
  );
  assert.equal(timeline?.[0].description, "Contexto.");
  assert.equal(timeline?.[0].time, "Setembro");
});
test("não cria uma linha do tempo para notícias sem eventos utilizáveis", () => {
  for (const data of [
    null,
    undefined,
    {},
    "",
    [],
    [null, 42, {}, { time: "ontem", title: "  " }],
  ]) {
    assert.deepEqual(newsTimeline(data), []);
  }
});
test("aceita um só evento e campos parciais sem inventar datas ou repetir frases", () => {
  assert.deepEqual(newsTimeline([{ description: "A votação foi adiada." }]), [
    { position: 1, title: "", description: "A votação foi adiada.", time: "" },
  ]);
  assert.equal(
    newsTimeline([{ title: "Votação", description: "Votação" }])[0].description,
    "",
  );
});
test("datas brasileiras e ISO mantêm o dia e rótulos livres continuam em texto", () => {
  assert.deepEqual(timelineDate("01/01/2027"), {
    iso: "2027-01-01",
    label: "01 jan 2027",
  });
  assert.deepEqual(timelineDate("2026-12-24"), timelineDate("24/12/2026"));
  for (const label of ["Próxima etapa", "31/02/2026", "2026-29-50", ""])
    assert.equal(timelineDate(label), undefined);
});
