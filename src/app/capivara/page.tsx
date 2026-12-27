import { Suspense } from "react";
import { Vote } from "lucide-react";
import { PageShell } from "@/components/ui";
import { VotingStatus } from "@/components/voting-page";
import { VoterDirectory } from "./voter-directory";

export const metadata = {
  title: "Capivara — Como votou",
  description:
    "Escolha um político e consulte votos individuais registrados em propostas e decisões públicas.",
};

export default function Capivara() {
  return (
    <PageShell>
      <div className="capivara-vote-page">
        <section className="wrap capivara-vote-hero">
          <div className="capivara-vote-intro">
            <span className="kicker">
              <Vote size={15} /> DECISÕES PÚBLICAS
            </span>
            <h1>Votações</h1>
            <p>
              Escolha um político e confira como ele votou nas propostas
              acompanhadas pelo Capivara, sempre com acesso à fonte oficial.
            </p>
            <small>
              Um voto específico não resume toda a atuação, opinião ou carreira
              de uma pessoa.
            </small>
          </div>

          <details className="capivara-vote-guide">
            <summary>Como consultar os votos</summary>
            <ol>
              <li>
                <b>01</b>
                <span>
                  <strong>Escolha o político</strong>
                  <small>
                    Encontre um representante com registros disponíveis.
                  </small>
                </span>
              </li>
              <li>
                <b>02</b>
                <span>
                  <strong>Pesquise a proposta</strong>
                  <small>
                    Filtre por tema, identificação ou posição registrada.
                  </small>
                </span>
              </li>
              <li>
                <b>03</b>
                <span>
                  <strong>Confira cada voto</strong>
                  <small>
                    Leia o contexto e consulte a publicação oficial.
                  </small>
                </span>
              </li>
            </ol>
          </details>
        </section>

        <Suspense fallback={<VotingStatus />}>
          <VoterDirectory />
        </Suspense>
      </div>
    </PageShell>
  );
}
