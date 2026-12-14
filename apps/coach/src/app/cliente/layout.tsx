import Image from "next/image";
import Link from "next/link";

const VOCI = [
  ["/cliente", "Oggi", 0],
  ["/cliente/allenamento", "Allenamento", 2],
  ["/cliente/nutrizione", "Nutrizione", 4],
  ["/cliente/progressi", "Progressi", 3],
  ["/cliente/profilo", "Profilo", 0],
] as const;

// App del cliente: pensata per il telefono, installabile dalla schermata Home.
export default function LayoutCliente({ children }: LayoutProps<"/cliente">) {
  return (
    <div className="mx-auto flex min-h-dvh max-w-md flex-col">
      <header className="flex items-center gap-3 px-5 pb-2 pt-6">
        <Image src="/brand/logo-mp-nero.png" alt="MP Coaching" width={44} height={28} className="dark:invert" />
        <span className="eyebrow">MP Coaching</span>
      </header>
      <main className="flex-1 px-5 pb-28 pt-4">{children}</main>
      <nav className="fixed inset-x-0 bottom-0 border-t border-dolomia bg-carta/95 backdrop-blur" aria-label="Menu app">
        <ul className="mx-auto flex max-w-md justify-around px-2 pb-[max(env(safe-area-inset-bottom),8px)] pt-2 text-xs">
          {VOCI.map(([href, nome, fase]) => (
            <li key={href}>
              {fase ? (
                <span className="block px-2 py-2 text-roccia/60" title="In arrivo">
                  {nome}
                </span>
              ) : (
                <Link href={href} className="block rounded-lg px-2 py-2 font-medium text-abete">
                  {nome}
                </Link>
              )}
            </li>
          ))}
        </ul>
      </nav>
    </div>
  );
}
