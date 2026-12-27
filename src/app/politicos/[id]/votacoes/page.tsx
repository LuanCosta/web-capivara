import { cache, Suspense } from "react";
import { notFound } from "next/navigation";
import { PageShell } from "@/components/ui";
import { VotingStatus } from "@/components/voting-page";
import { API } from "@/lib/data";
import { validVotingId } from "@/lib/voting-query";
import { VoteHistory, VotingHeader } from "./vote-history";

type Props = { params: Promise<{ id: string }> };

// Keep the title and initial HTML useful for crawlers without fetching the vote history.
const profileName = cache(async (id: string): Promise<string | null> => {
  if (!validVotingId(id)) notFound();
  try {
    const response = await fetch(API + "/representatives/" + id, {
      next: { revalidate: 3600 },
      signal: AbortSignal.timeout(2500),
    });
    if (!response.ok) return null;
    const { candidate } = await response.json();
    return typeof candidate?.nome === "string" ? candidate.nome : null;
  } catch {
    // The history API can still load independently in the browser.
    return null;
  }
});

export async function generateMetadata({ params }: Props) {
  const { id } = await params;
  const name = await profileName(id);
  return {
    title: name ? `Como votou ${name}` : "Histórico de votações",
    description: `Consulte as propostas e as posições registradas${name ? " de " + name : ""} nas votações acompanhadas pelo Capivara.`,
    alternates: { canonical: `/politicos/${id}/votacoes` },
  };
}

export default async function Votacoes({ params }: Props) {
  const { id } = await params;
  const name = await profileName(id);
  return (
    <PageShell>
      <Suspense
        fallback={
          <>
            <VotingHeader id={id} name={name} />
            <VotingStatus />
          </>
        }
      >
        <VoteHistory id={id} name={name} />
      </Suspense>
    </PageShell>
  );
}
