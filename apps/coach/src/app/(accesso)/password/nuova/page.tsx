"use client";
import { useState } from "react";
import { supabaseBrowser } from "@/lib/supabase/browser";
import { dopoAccesso } from "@/lib/azioni/sessione";
import { Avviso, Bottone, Campo } from "@/components/ui";

export default function NuovaPassword() {
  const [errore, setErrore] = useState("");
  async function salva(fd: FormData) {
    const { error } = await supabaseBrowser().auth.updateUser({ password: String(fd.get("password")) });
    if (error) return setErrore(error.message);
    await dopoAccesso(null);
  }
  return (
    <>
      <h1 className="font-display text-3xl font-bold text-abete">Nuova password</h1>
      <form action={salva} className="mt-6 space-y-4">
        <Campo etichetta="Password" nome="password" type="password" minLength={8} autoComplete="new-password" obbligatorio />
        <Avviso>{errore}</Avviso>
        <Bottone type="submit" className="w-full">
          Salva
        </Bottone>
      </form>
    </>
  );
}
