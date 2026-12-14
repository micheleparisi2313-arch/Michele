"use client";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { useState } from "react";
import { supabaseBrowser } from "@/lib/supabase/browser";
import { dopoAccesso } from "@/lib/azioni/sessione";
import { Avviso, Bottone, Campo } from "@/components/ui";

export function FormAccesso() {
  const params = useSearchParams();
  const [errore, setErrore] = useState(params.get("errore") === "account" ? "Questo account non è collegato a un coach." : "");
  const [attesa, setAttesa] = useState(false);

  async function accedi(fd: FormData) {
    setAttesa(true);
    setErrore("");
    const { error } = await supabaseBrowser().auth.signInWithPassword({
      email: String(fd.get("email")),
      password: String(fd.get("password")),
    });
    if (error) {
      setErrore(error.message === "Invalid login credentials" ? "Email o password non corrette." : error.message);
      setAttesa(false);
      return;
    }
    await dopoAccesso(params.get("da"));
  }

  return (
    <form action={accedi} className="space-y-4">
      <Campo etichetta="Email" nome="email" type="email" autoComplete="email" obbligatorio />
      <Campo etichetta="Password" nome="password" type="password" autoComplete="current-password" obbligatorio />
      <Avviso>{errore}</Avviso>
      <Bottone type="submit" disabled={attesa} className="w-full">
        {attesa ? "Accesso…" : "Accedi"}
      </Bottone>
      <p className="text-center text-sm text-roccia">
        <Link href="/password/recupero" className="underline">
          Password dimenticata?
        </Link>
      </p>
    </form>
  );
}
