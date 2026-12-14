"use client";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { Suspense } from "react";
import { cx } from "@/components/ui";

export type VoceMenu = { href: string; nome: string; fase?: number };
export type GruppoMenu = { titolo?: string; voci: VoceMenu[] };

// Il menu ricalca le aree del pannello: le voci delle fasi successive sono visibili ma spente.
export const MENU: GruppoMenu[] = [
  { voci: [{ href: "/coach", nome: "Home" }, { href: "/coach/clienti", nome: "Clienti" }] },
  {
    titolo: "Allenamento",
    voci: [
      { href: "/coach/programmi", nome: "Programmi", fase: 2 },
      { href: "/coach/allenamenti", nome: "Allenamenti completati", fase: 2 },
      { href: "/coach/esecuzioni", nome: "Esecuzioni", fase: 2 },
      { href: "/coach/workout", nome: "Workout e blocchi", fase: 2 },
      { href: "/coach/progressioni", nome: "Progressioni", fase: 2 },
      { href: "/coach/esercizi", nome: "Libreria esercizi" },
    ],
  },
  {
    titolo: "Monitoraggio",
    voci: [
      { href: "/coach/questionari", nome: "Questionari", fase: 3 },
      { href: "/coach/chat", nome: "Chat", fase: 3 },
      { href: "/coach/segnali", nome: "Segnali", fase: 6 },
      { href: "/coach/automazioni", nome: "Automazioni", fase: 6 },
    ],
  },
  { titolo: "Nutrizione", voci: [{ href: "/coach/nutrizione", nome: "Piani e macro", fase: 4 }] },
  {
    titolo: "Business",
    voci: [
      { href: "/coach/agenda", nome: "Agenda", fase: 5 },
      { href: "/coach/prenotazioni", nome: "Prenotazioni", fase: 5 },
      { href: "/coach/pacchetti", nome: "Pacchetti e pagamenti", fase: 5 },
      { href: "/coach/bacheca", nome: "Bacheca", fase: 5 },
      { href: "/coach/sito", nome: "Sito web", fase: 5 },
    ],
  },
  { voci: [{ href: "/coach/impostazioni", nome: "Impostazioni" }] },
];

// Senza Suspense il percorso non è noto durante il prerender: si mostra il menu senza voce attiva.
export function Navigazione() {
  return (
    <Suspense fallback={<Menu path="" />}>
      <MenuAttivo />
    </Suspense>
  );
}

function MenuAttivo() {
  return <Menu path={usePathname()} />;
}

function Menu({ path }: { path: string }) {
  const attiva = (h: string) => (h === "/coach" ? path === h : path === h || path.startsWith(`${h}/`));
  return (
    <nav className="space-y-5 text-sm" aria-label="Menu principale">
      {MENU.map((g, i) => (
        <div key={i}>
          {g.titolo && <p className="eyebrow mb-2 px-3">{g.titolo}</p>}
          <ul className="space-y-0.5">
            {g.voci.map((v) =>
              v.fase ? (
                <li key={v.href} className="flex items-center justify-between rounded-lg px-3 py-1.5 text-roccia/70" title={`Arriva nella fase ${v.fase}`}>
                  {v.nome}
                  <span className="font-mono text-[10px]">F{v.fase}</span>
                </li>
              ) : (
                <li key={v.href}>
                  <Link
                    href={v.href}
                    className={cx(
                      "block rounded-lg px-3 py-1.5 font-medium",
                      attiva(v.href) ? "bg-abete text-su-primario" : "text-abete hover:bg-morbido",
                    )}
                  >
                    {v.nome}
                  </Link>
                </li>
              ),
            )}
          </ul>
        </div>
      ))}
    </nav>
  );
}
