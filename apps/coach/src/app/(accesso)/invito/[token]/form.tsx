"use client";
import { useState } from "react";
import { useRouter } from "next/navigation";
import { supabaseBrowser } from "@/lib/supabase/browser";
import { Avviso, Bottone, Campo } from "@/components/ui";

export function FormInvito({ token, email, nome }: { token: string; email: string; nome: string }) {
  const router = useRouter();
  const [errore, setErrore] = useState("");
  const [inviata, setInviata] = useState(false);
  const [attesa, setAttesa] = useState(false);

  async function attiva(fd: FormData) {
    setAttesa(true);
    setErrore("");
    const { data, error } = await supabaseBrowser().auth.signUp({
      email,
      password: String(fd.get("password")),
      options: {
        data: { full_name: nome, invite_token: token },
        emailRedirectTo: `${window.location.origin}/auth/callback`,
      },
    });
    setAttesa(false);
    if (error) return setErrore(error.message.includes("Invito") ? "Questo invito non è più valido: chiedine uno nuovo al tuo coach." : error.message);
    if (data.session) {
      router.push("/cliente");
      router.refresh();
    }
    else setInviata(true);
  }

  if (inviata) return <Avviso tipo="ok">Ti ho mandato un&apos;email di conferma: aprila per entrare nell&apos;app.</Avviso>;

  return (
    <form action={attiva} className="space-y-4">
      <Campo etichetta="Email" nome="email" value={email} readOnly />
      <Campo etichetta="Scegli una password" nome="password" type="password" autoComplete="new-password" minLength={8} aiuto="Almeno 8 caratteri." obbligatorio />
      <Avviso>{errore}</Avviso>
      <Bottone type="submit" disabled={attesa} className="w-full">
        {attesa ? "Attivo l'account…" : "Attiva il mio account"}
      </Bottone>
    </form>
  );
}
