"use client";
import { useState } from "react";
import { supabaseBrowser } from "@/lib/supabase/browser";
import { Avviso, Bottone, Campo } from "@/components/ui";

export default function RecuperoPassword() {
  const [stato, setStato] = useState<"" | "inviata" | string>("");
  async function invia(fd: FormData) {
    const { error } = await supabaseBrowser().auth.resetPasswordForEmail(String(fd.get("email")), {
      redirectTo: `${window.location.origin}/auth/callback?da=/password/nuova`,
    });
    setStato(error ? error.message : "inviata");
  }
  return (
    <>
      <h1 className="font-display text-3xl font-bold text-abete">Recupera la password</h1>
      <p className="mb-6 mt-1 text-roccia">Ti mando un link per sceglierne una nuova.</p>
      {stato === "inviata" ? (
        <Avviso tipo="ok">Se l&apos;email è registrata, troverai il link nella posta.</Avviso>
      ) : (
        <form action={invia} className="space-y-4">
          <Campo etichetta="Email" nome="email" type="email" obbligatorio />
          <Avviso>{stato}</Avviso>
          <Bottone type="submit" className="w-full">
            Invia il link
          </Bottone>
        </form>
      )}
    </>
  );
}
