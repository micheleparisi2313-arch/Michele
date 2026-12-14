import Link from "next/link";
import { Suspense } from "react";
import { BottoneLink, Caricamento, Etichetta, Intestazione, Vuoto } from "@/components/ui";
import { richiediCoach } from "@/lib/auth";
import { LIVELLI, type PassoProgressione } from "@/lib/domain/programmi";

export const metadata = { title: "Progressioni" };

export default function Progressioni() {
  return (
    <>
      <Intestazione
        titolo="Progressioni"
        sotto="Modelli settimana per settimana (serie, ripetizioni, RIR…) da applicare a un esercizio del programma in un colpo solo."
        azioni={<BottoneLink href="/coach/progressioni/nuova">Nuova progressione</BottoneLink>}
      />
      <Suspense fallback={<Caricamento righe={4} />}>
        <Elenco />
      </Suspense>
    </>
  );
}

async function Elenco() {
  const { supabase } = await richiediCoach();
  const { data } = await supabase.from("progressions").select("id, name, level, folder, weeks").order("name");
  const righe = (data ?? []) as { id: string; name: string; level: keyof typeof LIVELLI; folder: string | null; weeks: PassoProgressione[] }[];
  if (righe.length === 0)
    return (
      <Vuoto titolo="Ancora nessuna progressione" azione={<BottoneLink href="/coach/progressioni/nuova">Crea la prima</BottoneLink>}>
        Per esempio: fondamentale 3→4→5 serie con RIR 2→1→0 e scarico finale.
      </Vuoto>
    );
  return (
    <ul className="grid gap-3 sm:grid-cols-2 xl:grid-cols-3">
      {righe.map((p) => (
        <li key={p.id}>
          <Link href={`/coach/progressioni/${p.id}`} className="block h-full rounded-xl border border-dolomia bg-carta p-4 hover:border-abete">
            {p.folder && <Etichetta>{p.folder}</Etichetta>}
            <p className="mt-1 font-medium text-abete">{p.name}</p>
            <p className="mt-1 text-sm text-roccia">
              {LIVELLI[p.level]} · {p.weeks.length} settimane
            </p>
            <p className="mt-3 truncate font-mono text-xs text-roccia">
              {p.weeks.map((w) => `${w.sets ?? "-"}×${w.reps || "-"}${w.rir ? ` RIR ${w.rir}` : w.rpe ? ` RPE ${w.rpe}` : ""}`).join(" · ")}
            </p>
          </Link>
        </li>
      ))}
    </ul>
  );
}
