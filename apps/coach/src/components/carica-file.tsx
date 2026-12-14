"use client";
import { useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { supabaseBrowser } from "@/lib/supabase/browser";
import { Avviso, Bottone } from "@/components/ui";
import type { StatoForm } from "@/lib/form";

const MAX = 50 * 1024 * 1024;

export function nomeFileSicuro(nome: string) {
  return nome.normalize("NFKD").replace(/[^\w.\-]+/g, "_").slice(-80) || "file";
}

// Carica un file nello storage dal browser, poi lo registra con una Server Function.
export function CaricaFile({
  bucket,
  cartella,
  accetta,
  registra,
  etichetta = "Carica",
}: {
  bucket: "client-files" | "exercise-media" | "executions";
  cartella: string;
  accetta?: string;
  registra: (nome: string, path: string) => Promise<StatoForm>;
  etichetta?: string;
}) {
  const input = useRef<HTMLInputElement>(null);
  const router = useRouter();
  const [stato, setStato] = useState<StatoForm>();
  const [attesa, setAttesa] = useState(false);

  async function carica() {
    const file = input.current?.files?.[0];
    if (!file) return setStato({ errore: "Scegli un file." });
    if (file.size > MAX) return setStato({ errore: "Il file supera i 50 MB." });
    setAttesa(true);
    setStato(undefined);
    const path = `${cartella}/${crypto.randomUUID()}-${nomeFileSicuro(file.name)}`;
    const { error } = await supabaseBrowser().storage.from(bucket).upload(path, file, { contentType: file.type || undefined });
    if (error) {
      setAttesa(false);
      return setStato({ errore: error.message });
    }
    const r = await registra(file.name, path);
    setAttesa(false);
    setStato(r);
    if (!r?.errore && input.current) input.current.value = "";
    router.refresh();
  }

  return (
    <div className="space-y-2">
      <div className="flex flex-wrap items-center gap-3">
        <input ref={input} type="file" accept={accetta} className="text-sm" aria-label="File da caricare" />
        <Bottone type="button" variante="secondario" disabled={attesa} onClick={carica}>
          {attesa ? "Caricamento…" : etichetta}
        </Bottone>
      </div>
      <Avviso>{stato?.errore}</Avviso>
      <Avviso tipo="ok">{stato?.ok}</Avviso>
    </div>
  );
}
