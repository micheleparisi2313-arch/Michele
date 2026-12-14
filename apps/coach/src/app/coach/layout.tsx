import Image from "next/image";
import Link from "next/link";
import { Suspense } from "react";
import { Navigazione } from "@/components/coach/navigazione";
import { richiediCoach } from "@/lib/auth";
import { esci } from "@/lib/azioni/sessione";

export default function LayoutCoach({ children }: LayoutProps<"/coach">) {
  return (
    <div className="min-h-dvh lg:grid lg:grid-cols-[248px_1fr]">
      <aside className="border-b border-dolomia bg-carta px-4 py-5 lg:sticky lg:top-0 lg:h-dvh lg:overflow-y-auto lg:border-b-0 lg:border-r">
        <Link href="/coach" className="mb-6 flex items-center gap-3 px-3">
          <Image src="/brand/logo-mp-nero.png" alt="MP Coaching" width={48} height={31} className="dark:invert" />
          <span className="font-display text-base font-bold text-abete">Coach</span>
        </Link>
        <details className="lg:hidden">
          <summary className="cursor-pointer px-3 py-1 text-sm font-medium text-abete">Menu</summary>
          <div className="pt-3">
            <Navigazione />
          </div>
        </details>
        <div className="hidden lg:block">
          <Navigazione />
        </div>
        <div className="mt-8 border-t border-dolomia px-3 pt-4 text-sm">
          <Suspense fallback={<span className="text-roccia">…</span>}>
            <NomeCoach />
          </Suspense>
          <form action={esci}>
            <button className="mt-2 text-roccia underline hover:text-abete">Esci</button>
          </form>
        </div>
      </aside>
      <main className="mx-auto w-full max-w-6xl px-5 py-8 lg:px-10">{children}</main>
    </div>
  );
}

async function NomeCoach() {
  const { coach } = await richiediCoach();
  return <p className="font-medium text-abete">{coach.display_name || "Coach"}</p>;
}
