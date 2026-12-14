import { LogoMP } from "@/components/brand/logo";
import { BottoneLink } from "@/components/ui";
import { Orizzonte } from "@/components/brand/logo";

export default function Benvenuto() {
  return (
    <main className="mx-auto flex min-h-dvh max-w-3xl flex-col justify-center px-6 py-16">
      <LogoMP larghezza={96} className="mb-10 text-abete" />
      <p className="eyebrow">MP Coaching · Primiero</p>
      <h1 className="mt-4 font-display text-5xl leading-[1.02] text-abete sm:text-6xl">
        Allenamento, alimentazione e progressi.
        <span className="block text-roccia">Con la tua guida.</span>
      </h1>
      <Orizzonte className="mt-6 w-24" />
      <p className="mt-5 max-w-[34ch] text-lg text-roccia">
        L&apos;app in cui trovi il tuo programma, segni i carichi e resti in contatto con il coach. Metodo, cura, costanza.
      </p>
      <div className="mt-10 flex flex-wrap gap-3">
        <BottoneLink href="/accedi">Accedi</BottoneLink>
        <BottoneLink href="/registrati" variante="secondario">
          Sono un coach
        </BottoneLink>
      </div>
    </main>
  );
}
