import { BottoneLink } from "@/components/ui";

export default function NonTrovata() {
  return (
    <main className="grid min-h-dvh place-items-center px-6 text-center">
      <div>
        <p className="eyebrow">404</p>
        <h1 className="mt-2 font-display text-3xl font-bold text-abete">Pagina non trovata</h1>
        <p className="mt-2 text-roccia">Il sentiero finisce qui.</p>
        <BottoneLink href="/" className="mt-6">
          Torna all&apos;inizio
        </BottoneLink>
      </div>
    </main>
  );
}
