import Image from "next/image";
import { BottoneLink } from "@/components/ui";

export default function Benvenuto() {
  return (
    <main className="mx-auto flex min-h-dvh max-w-3xl flex-col justify-center px-6 py-16">
      <Image src="/brand/logo-mp-nero.png" alt="MP Coaching" width={96} height={62} className="mb-10 dark:invert" priority />
      <p className="eyebrow">MP Coaching · Primiero</p>
      <h1 className="mt-4 font-display text-5xl font-bold leading-[0.95] tracking-tight text-abete sm:text-6xl">
        Allenamento, alimentazione e progressi.
        <span className="block font-medium italic text-larice">Con la tua guida.</span>
      </h1>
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
