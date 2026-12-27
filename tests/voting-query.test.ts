import { test } from "node:test";
import assert from "node:assert/strict";
import { votingPath } from "../src/lib/voting-query.ts";

test("lista mantém 20 por página e aceita apenas o filtro de partido", () => {
  const query = new URLSearchParams({
    party: "UNIÃO",
    offset: "20",
    limit: "100",
    substantiveOnly: "false",
  });
  assert.equal(
    votingPath(query),
    "/representatives/voters?substantiveOnly=true&limit=20&offset=20&party=UNI%C3%83O",
  );
});
test("histórico mantém a pesquisa como texto, a posição e o recorte substantivo", () => {
  const query = new URLSearchParams({
    position: "FOR",
    search: "PL 4675/2025 & teste",
    offset: "40",
  });
  assert.equal(
    votingPath(query, "1203"),
    "/representatives/1203/votes/grouped?substantiveOnly=true&limit=20&offset=40&position=FOR&search=PL+4675%2F2025+%26+teste",
  );
});
test("descarta offsets inválidos e rejeita IDs ou filtros fora do contrato", () => {
  for (const id of ["-1", "NaN", "0", "9999999999", "a/b", ""])
    assert.equal(votingPath(new URLSearchParams(), id), null);
  assert.equal(votingPath(new URLSearchParams("position=NO"), "1203"), null);
  assert.equal(votingPath(new URLSearchParams("party=AD%26X")), null);
  assert.equal(votingPath(new URLSearchParams({ party: "S/PARTIDO" })), null);
  for (const offset of ["-1", "1.5", "NaN", "1001"])
    assert.equal(
      votingPath(new URLSearchParams({ offset })),
      votingPath(new URLSearchParams()),
    );
});
