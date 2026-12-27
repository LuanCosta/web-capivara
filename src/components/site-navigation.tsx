"use client";

import Link from "next/link";
import {
  Bookmark,
  House,
  Landmark,
  Menu,
  Newspaper,
  TrendingUp,
  Users,
  Vote,
  X,
} from "lucide-react";
import { usePathname } from "next/navigation";
import { useEffect, useRef } from "react";

const links = [
  { href: "/", label: "Início", icon: House },
  { href: "/noticias", label: "Notícias", icon: Newspaper },
  { href: "/politicos", label: "Políticos", icon: Users },
  { href: "/capivara", label: "Votações", icon: Landmark },
  { href: "/em-alta", label: "Em alta", icon: TrendingUp },
  { href: "/salvos", label: "Salvos", icon: Bookmark },
  { href: "/meu-voto", label: "Meu Voto", icon: Vote },
];
const [home, , people, votes, trending, saved, myVote] = links;

export function SiteNavigation() {
  const pathname = usePathname();
  const menu = useRef<HTMLDetailsElement>(null);
  const current =
    pathname.includes("/votacoes") || pathname.startsWith("/propostas/")
      ? votes.href
      : "/" + pathname.split("/")[1];

  useEffect(() => {
    const close = () => {
      if (menu.current) menu.current.open = false;
    };
    close();
    function outside(event: PointerEvent) {
      if (!menu.current?.contains(event.target as Node)) close();
    }
    function escape(event: KeyboardEvent) {
      if (event.key === "Escape" && menu.current?.open) {
        close();
        menu.current.querySelector("summary")?.focus();
      }
    }
    document.addEventListener("pointerdown", outside);
    document.addEventListener("keydown", escape);
    return () => {
      document.removeEventListener("pointerdown", outside);
      document.removeEventListener("keydown", escape);
    };
  }, [pathname]);

  function item({ href, label, icon: Icon }: (typeof links)[number]) {
    return (
      <Link
        href={href}
        prefetch={current === votes.href || href === votes.href ? false : null}
        key={href}
        className={href === myVote.href ? "ballot" : undefined}
        aria-current={current === href ? "page" : undefined}
      >
        <Icon size={18} aria-hidden="true" />
        {label}
      </Link>
    );
  }

  return (
    <>
      <nav className="site-nav" aria-label="Navegação principal">
        {links.map(item)}
      </nav>
      <details className="compact-menu" ref={menu}>
        <summary aria-label="Menu de navegação">
          <Menu />
          <X />
        </summary>
        <nav
          aria-label="Todas as seções"
          onClick={() => {
            if (menu.current) menu.current.open = false;
          }}
        >
          {links.map(item)}
          <Link href="/sobre">Ajuda e transparência</Link>
          <Link href="/contato">Contato</Link>
        </nav>
      </details>
      <nav className="tabbar" aria-label="Atalhos">
        {[home, people, myVote, trending, saved].map(item)}
      </nav>
    </>
  );
}
