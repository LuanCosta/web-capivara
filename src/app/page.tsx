import { AppButton, PageShell } from "@/components/ui";
import { getNews } from "@/lib/data";
import { getHomeTrending } from "@/lib/trending-discovery";
import { DailySummaryLoader } from "@/components/daily-summary";
import { HomeNews } from "@/components/home-news";
import { HomeTrending } from "@/components/home-trending";

export const revalidate = 300;

export default async function Home() {
  const [news, trending] = await Promise.all([getNews(), getHomeTrending().catch(() => null)]);
  return (
    <PageShell>
      <HomeNews
        initialNews={news}
        sidebar={
          <>
            <DailySummaryLoader />
            <HomeTrending initialTrending={trending} />
          </>
        }
      />
      <section className="wrap android-note">
        <div>
          <h2>Capivara no Android</h2>
          <p>
            Receba alertas sobre quem você acompanha e salve notícias no
            celular.
          </p>
        </div>
        <AppButton small />
      </section>
    </PageShell>
  );
}
