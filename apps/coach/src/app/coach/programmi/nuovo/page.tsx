import Link from "next/link";
import { Suspense } from "react";
import { Caricamento, Scheda, Selezione } from "@/components/ui";
import { FormAzione } from "@/components/form-azione";
import { CampiInfoProgramma } from "@/components/programmi/form-info";
import { richiediCoach } from "@/lib/auth";
import { creaProgramma } from "@/lib/azioni/programmi";

export const metadata = { title: "Nuovo programma" };

export default function NuovoProgramma({ searchParams }: PageProps<"/coach/programmi/nuovo">) {
  return (
    <div className="max-w-2xl">
      <p className="eyebrow mb-2">
        <Link href="/coach/programmi">Programmi</Link>
      </p>
      <h1 className="mb-6 font-display text-3xl text-abete">Nuovo programma</h1>
      <Suspense fallback={<Caricamento righe={5} />}>
        <Modulo searchParams={searchParams} />
      </Suspense>
    </div>
  );
}

async function Modulo({ searchParams }: { searchParams: Promise<Record<string, string | string[] | undefined>> }) {
  const sp = await searchParams;
  const { supabase } = await richiediCoach();
  const { data } = await supabase.from("programs").select("id, name, folder, is_template").is("client_id", null).order("name");
  const programmi = data ?? [];
  const modelli = programmi.filter((p) => p.is_template);
  const cartelle = [...new Set(programmi.map((p) => p.folder).filter(Boolean))] as string[];
  const scelto = typeof sp.modello === "string" ? sp.modello : "";

  return (
    <Scheda>
      <FormAzione azione={creaProgramma} etichetta="Crea programma">
        <Selezione
          etichetta="Parti da"
          nome="modello"
          vuota="Programma vuoto (manuale)"
          defaultValue={scelto}
          opzioni={[
            ...modelli.map((m) => [m.id, `Modello · ${m.name}`] as [string, string]),
            ...programmi.filter((p) => !p.is_template).map((p) => [p.id, p.name] as [string, string]),
          ]}
        />
        <CampiInfoProgramma cartelle={cartelle} />
      </FormAzione>
    </Scheda>
  );
}
