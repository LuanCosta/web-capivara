"use client";

import Link from "next/link";
import {
  ArrowLeft,
  ArrowRight,
  ArrowUpRight,
  Search,
  Vote,
} from "lucide-react";
import {
  useVotingPage,
  VotingStatus,
  VotingFilterLink,
  submitVotingFilter,
} from "@/components/voting-page";
import { validParty, votingOffset, VOTING_PAGE_SIZE } from "@/lib/voting-query";

const initials = (name: string) =>
  name
    .split(/\s+/)
    .slice(0, 2)
    .map((part) => part[0])
    .join("")
    .toUpperCase();

export function VoterDirectory() {
  const { page, query, retry } = useVotingPage();
  if (!page || !("parties" in page))
    return <VotingStatus retry={page === undefined ? undefined : retry} />;
  const party = query.get("party") || "";
  const offset = votingOffset(query);
  const href = (nextOffset: number) => {
    const query = new URLSearchParams();
    if (party) query.set("party", party);
    query.set("offset", String(nextOffset));
    return `/capivara?${query}`;
  };

  return (
    <section className="wrap capivara-vote-directory">
      <header className="capivara-vote-directory-head">
        <div>
          <span>VOTAÇÕES NOMINAIS</span>
          <h2>Quem você quer consultar?</h2>
        </div>
        <strong>
          {page.total}{" "}
          {page.total === 1 ? "político encontrado" : "políticos encontrados"}
        </strong>
      </header>

      <div className="capivara-vote-toolbar">
        <form onSubmit={submitVotingFilter} className="capivara-filter">
          <label>
            <span>Filtrar por partido</span>
            <select name="party" key={party} defaultValue={party}>
              <option value="">Todos os partidos</option>
              {page.parties.map((party) => (
                <option value={party} key={party} disabled={!validParty(party)}>
                  {party}
                </option>
              ))}
            </select>
          </label>
          <button type="submit">
            <Search size={16} /> Aplicar filtro
          </button>
        </form>
        <p className="coverage-note">{page.coverage}</p>
      </div>

      {page.items.length ? (
        <div className="voter-grid capivara-voter-grid">
          {page.items.map((person, index) => (
            <Link
              prefetch={false}
              href={`/politicos/${person.candidateId}/votacoes`}
              className="voter-card capivara-voter-card"
              key={person.candidateId}
            >
              <small className="capivara-voter-index">
                {String(offset + index + 1).padStart(2, "0")}
              </small>
              {person.imageUrl ? (
                <span
                  className="voter-avatar"
                  style={{
                    backgroundImage: `url(${JSON.stringify(person.imageUrl)})`,
                  }}
                />
              ) : (
                <span className="voter-avatar">{initials(person.name)}</span>
              )}
              <span className="capivara-voter-copy">
                <b>{person.party || "Partido não informado"}</b>
                <strong>{person.name}</strong>
                <small>
                  {person.voteCount}{" "}
                  {person.voteCount === 1
                    ? "voto registrado"
                    : "votos registrados"}
                </small>
              </span>
              <span className="capivara-voter-open">
                Ver decisões <ArrowUpRight size={16} />
              </span>
            </Link>
          ))}
        </div>
      ) : (
        <div className="empty-state capivara-vote-empty">
          <Vote size={26} />
          <h2>Nenhum político disponível neste recorte</h2>
          <p>
            Isso não comprova ausência de atuação. Tente novamente ou altere o
            filtro.
          </p>
        </div>
      )}

      <nav
        className="pagination capivara-vote-pagination"
        aria-label="Paginação"
      >
        {offset > 0 ? (
          <VotingFilterLink href={href(Math.max(0, offset - VOTING_PAGE_SIZE))}>
            <ArrowLeft size={16} /> Anterior
          </VotingFilterLink>
        ) : (
          <span />
        )}
        {page.hasNext && page.nextOffset != null && (
          <VotingFilterLink href={href(page.nextOffset)}>
            Próxima página <ArrowRight size={16} />
          </VotingFilterLink>
        )}
      </nav>
    </section>
  );
}
