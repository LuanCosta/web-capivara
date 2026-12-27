import { Wordmark } from "./wordmark";
import Link from "next/link";
import {
  ArrowRight,
  Bolt,
  Newspaper,
  Search,
  ShieldCheck,
  Sparkles,
  TrendingUp,
  Users,
} from "lucide-react";
import type { Politician } from "@/lib/data";
import { getPlayStoreUrl } from "@/lib/play-store";
import { formatPoliticianRole } from "@/lib/politician";
import { SiteNavigation } from "./site-navigation";
export { NewsCard } from "./news-card";

export function Logo() {
  return (
    <Link
      prefetch={false}
      className="logo"
      href="/"
      aria-label="Capivara — Política e informação"
    >
      <Wordmark />
    </Link>
  );
}
export function Header() {
  return (
    <header className="site-header">
      <div className="nav wrap">
        <Logo />
        <SiteNavigation />
      </div>
    </header>
  );
}
const playStoreUrl = getPlayStoreUrl(process.env.NEXT_PUBLIC_PLAY_STORE_URL);
export function Footer() {
  return (
    <footer className="site-footer">
      <div className="wrap footer-grid">
        <div>
          <Logo />
          <p>Política explicada sem complicação.</p>
          <a
            className="footer-app-link"
            href={playStoreUrl}
            target="_blank"
            rel="noopener noreferrer"
          >
            Também disponível para Android <ArrowRight size={14} />
          </a>
        </div>
        <div>
          <b>Conteúdo</b>
          <Link prefetch={false} href="/noticias">Notícias</Link>
          <Link prefetch={false} href="/politicos">Políticos</Link>
          <Link prefetch={false} href="/meu-voto">Meu Voto</Link>
          <Link prefetch={false} href="/capivara">Votações</Link>
          <Link prefetch={false} href="/em-alta">Em alta</Link>
        </div>
        <div>
          <b>Transparência</b>
          <Link prefetch={false} href="/sobre">Sobre o Capivara</Link>
          <Link prefetch={false} href="/politica-editorial">Política editorial</Link>
          <Link prefetch={false} href="/uso-de-ia">Uso de IA</Link>
          <Link prefetch={false} href="/politica-de-privacidade">Privacidade</Link>
          <Link prefetch={false} href="/contato">Contato</Link>
        </div>
      </div>
      <div className="wrap copyright">
        © 2026 Capivara. Informação para entender, não para confundir.
      </div>
    </footer>
  );
}
export function AppButton({ small = false }: { small?: boolean }) {
  return (
    <a
      className={`button ${small ? "small" : ""}`}
      href={playStoreUrl}
      target="_blank"
      rel="noopener noreferrer"
    >
      {small ? "Ver app para Android" : "Baixar para Android"}
      <ArrowRight size={17} />
    </a>
  );
}
export function PageShell({
  children,
  monetizable = false,
}: {
  children: React.ReactNode;
  monetizable?: boolean;
}) {
  return (
    <>
      <Header />
      <main data-adsense-content={monetizable ? "true" : undefined}>
        {children}
      </main>
      <Footer />
    </>
  );
}
export function Avatar({ p }: { p: Politician }) {
  return p.image ? (
    <span
      className="avatar photo"
      style={{ backgroundImage: `url(${JSON.stringify(p.image)})` }}
    />
  ) : (
    <span className={`avatar a-${p.id}`}>{p.initials}</span>
  );
}
export function PoliticianCard({ p, rank }: { p: Politician; rank?: number }) {
  return (
    <Link href={`/politicos/${p.id}`} className="politician-card">
      {rank && <strong className="rank">0{rank}</strong>}
      <Avatar p={p} />
      <div className="politician-info">
        <h3>{p.name}</h3>
        <p>
          <span className="party">{p.party}</span>
          {p.number && <span className="politician-number">{p.number}</span>}
        </p>
        <small>{formatPoliticianRole(p.role)}</small>
      </div>
      {p.growth && (
        <strong className="growth">
          <TrendingUp size={16} /> {p.growth}%
        </strong>
      )}
      <span className="card-arrow" aria-hidden="true">
        <ArrowRight size={17} />
      </span>
    </Link>
  );
}
export function SectionTitle({
  eyebrow,
  title,
  link,
}: {
  eyebrow?: string;
  title: string;
  link?: string;
}) {
  return (
    <div className="section-title">
      <div>
        {eyebrow && <span>{eyebrow}</span>}
        <h2>{title}</h2>
      </div>
      {link && (
        <Link href={link}>
          Ver tudo <ArrowRight size={16} />
        </Link>
      )}
    </div>
  );
}
export const featureIcons = [
  Sparkles,
  ShieldCheck,
  Bolt,
  Users,
  Newspaper,
  Search,
];
