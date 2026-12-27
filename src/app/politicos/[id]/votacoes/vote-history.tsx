"use client";
import Link from "next/link";
import {
  ArrowLeft,
  ArrowRight,
  CheckCircle2,
  ChevronDown,
  ExternalLink,
  MinusCircle,
  Search,
  XCircle,
} from "lucide-react";
import { decisionTypeLabel, formatIsoDate } from "@/lib/representatives";
import {
  useVotingPage,
  VotingStatus,
  VotingFilterLink,
  submitVotingFilter,
} from "@/components/voting-page";
import { votingOffset, VOTING_PAGE_SIZE } from "@/lib/voting-query";

const positionLabel = (position?: string) =>
  ({ FOR: "A favor", AGAINST: "Contra", ABSTENTION: "Abstenção" })[
    position || ""
  ] || "Posição não informada";
const positionClass = (position?: string) =>
  position === "FOR"
    ? "for"
    : position === "AGAINST"
      ? "against"
      : position === "ABSTENTION"
        ? "abstention"
        : "unknown";
const PositionIcon = ({ position }: { position?: string }) =>
  position === "FOR" ? (
    <CheckCircle2 />
  ) : position === "AGAINST" ? (
    <XCircle />
  ) : (
    <MinusCircle />
  );

type HeaderProps = { id: string; name: string | null };

export function VotingHeader({ id, name }: HeaderProps) {
  return (
    <section className="wrap page-hero vote-page-hero">
      <Link prefetch={false} className="article-back" href={`/politicos/${id}`}>
        <ArrowLeft size={16} /> Voltar ao perfil
      </Link>
      <span className="kicker">COMO VOTOU</span>
      <h1>{name || "Histórico de votações"}</h1>
      <p>
        Veja a posição registrada em cada decisão. Um voto específico não resume
        a opinião do político sobre toda a proposta.
      </p>
    </section>
  );
}
export function VoteHistory({ id, name }: HeaderProps) {
  const { page, query: params, retry } = useVotingPage(id);
  if (!page || !("politician" in page))
    return (
      <>
        <VotingHeader id={id} name={name} />
        <VotingStatus retry={page === undefined ? undefined : retry} />
      </>
    );
  const query = {
    search: params.get("search") || "",
    position: params.get("position") || "",
  };
  const offset = votingOffset(params);
  const href = (nextOffset: number) => {
    const p = new URLSearchParams();
    if (query.search) p.set("search", query.search);
    if (query.position) p.set("position", query.position);
    p.set("offset", String(nextOffset));
    return `/politicos/${id}/votacoes?${p}`;
  };
  const filterHref = (position: string) => {
    const p = new URLSearchParams();
    if (query.search) p.set("search", query.search);
    if (position) p.set("position", position);
    return `/politicos/${id}/votacoes?${p}`;
  };
  const filters = [
    { value: "", label: "Todos" },
    { value: "FOR", label: "A favor" },
    { value: "AGAINST", label: "Contra" },
    { value: "ABSTENTION", label: "Abstenção" },
  ];
  return (
    <>
      <VotingHeader id={id} name={page.politician.name} />
      <section className="wrap vote-results">
        <form
          onSubmit={submitVotingFilter}
          className="vote-search"
          action={`/politicos/${id}/votacoes`}
        >
          <input type="hidden" name="position" value={query.position || ""} />
          <label>
            <span>Pesquisar proposta ou tema</span>
            <div>
              <Search size={18} />
              <input
                name="search"
                key={query.search}
                defaultValue={query.search}
                maxLength={200}
                placeholder="Ex.: PEC 8/2025 ou escala 6x1"
              />
            </div>
          </label>
          <button type="submit">Pesquisar</button>
          {query.search && (
            <VotingFilterLink href={filterHref(query.position || "")}>
              Limpar busca
            </VotingFilterLink>
          )}
        </form>
        <nav
          className="vote-position-filters"
          aria-label="Filtrar por posição do político"
        >
          {filters.map((filter) => (
            <VotingFilterLink
              href={filterHref(filter.value)}
              className={`${positionClass(filter.value)} ${(query.position || "") === filter.value ? "active" : ""}`}
              aria-current={
                (query.position || "") === filter.value ? "page" : undefined
              }
              key={filter.value}
            >
              {filter.value && <PositionIcon position={filter.value} />}{" "}
              {filter.label}
            </VotingFilterLink>
          ))}
        </nav>
        <div className="vote-summary">
          <span>
            <b>{page.total}</b> propostas
          </span>
          <span>
            <b>{page.totalVotes}</b> votações distintas
          </span>
        </div>
        <p className="coverage-note">{page.coverage}</p>
        {page.items.length ? (
          <div className="proposal-groups">
            {page.items.map((group) => (
              <article
                className="proposal-group"
                key={`${group.house}-${group.proposalId}`}
              >
                <header>
                  <div className="proposal-group-title">
                    <span>{group.house}</span>
                    <h2>{group.identification}</h2>
                    <p>{group.description}</p>
                    <small>
                      {group.voteCount}{" "}
                      {group.voteCount === 1
                        ? "decisão registrada"
                        : "decisões registradas"}
                    </small>
                  </div>
                  <Link
                    prefetch={false}
                    className="open-proposal"
                    href={`/propostas/${group.house}/${group.proposalId}`}
                  >
                    Ver proposta completa <ArrowRight size={16} />
                  </Link>
                </header>
                <div className="group-votings">
                  {group.votings.map((vote) => (
                    <details
                      className={`vote-decision vote-${positionClass(vote.position)}`}
                      key={`${vote.house}-${vote.votingId}`}
                    >
                      <summary>
                        <span className="vote-position">
                          <PositionIcon position={vote.position} />
                          <span>
                            <b>{positionLabel(vote.position)}</b>
                            <small>
                              Voto registrado:{" "}
                              {vote.originalVote || "não informado"}
                            </small>
                          </span>
                        </span>
                        <span className="vote-decision-meta">
                          <b>{formatIsoDate(vote.votedOn)}</b>
                          <small>{decisionTypeLabel(vote.decisionType)}</small>
                        </span>
                        <span className="vote-expand">
                          <b>Ver detalhes</b>
                          <ChevronDown size={19} />
                        </span>
                      </summary>
                      <div className="vote-decision-body">
                        <h3>O que foi decidido</h3>
                        <p>{vote.votingDescription}</p>
                        {vote.explanation?.votingExplanation && (
                          <div className="ai-explanation">
                            <span>CAPIVARA EXPLICA · EXPLICAÇÃO POR IA</span>
                            <p>{vote.explanation.votingExplanation}</p>
                          </div>
                        )}
                        {vote.source?.publicUrl && (
                          <a
                            href={vote.source.publicUrl}
                            target="_blank"
                            rel="noopener noreferrer"
                          >
                            Consultar fonte oficial <ExternalLink size={14} />
                          </a>
                        )}
                      </div>
                    </details>
                  ))}
                </div>
              </article>
            ))}
          </div>
        ) : (
          <div className="empty-state">
            <h2>Nenhuma proposta encontrada neste recorte</h2>
            <p>
              Altere a pesquisa ou os filtros. A lista vazia não comprova
              ausência de atuação.
            </p>
          </div>
        )}
        <nav className="pagination">
          {offset > 0 ? (
            <VotingFilterLink
              href={href(Math.max(0, offset - VOTING_PAGE_SIZE))}
            >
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
    </>
  );
}
