"use client";
import Link from "next/link";
import { useState } from "react";
import { useRouter } from "next/navigation";
import { supabaseBrowser } from "@/lib/supabase/browser";
import { Avviso, Bottone, Campo } from "@/components/ui";

export default function Registrati() {
  const router = useRouter();
  const [errore, setErrore] = useState("");
  const [inviata, setInviata] = useState(false);
  const [attesa, setAttesa] = useState(false);

  async function registra(fd: FormData) {
    setAttesa(true);
    setErrore("");
    const { data, error } = await supabaseBrowser().auth.signUp({
      email: String(fd.get("email")),
      password: String(fd.get("password")),
      options: {
        data: { full_name: String(fd.get("nome")).trim() },
        emailRedirectTo: `${window.location.origin}/auth/callback`,
      },
    });
    setAttesa(false);
    if (error) return setErrore(error.message);
    if (data.session) {
      router.push("/coach");
      router.refresh();
    }
    else setInviata(true);
  }

  if (inviata)
    return (
      <>
        <h1 className="font-display text-3xl font-bold text-abete">Controlla la posta</h1>
        <p className="mt-2 text-roccia">Ti ho mandato un link per confermare l&apos;email. Aprilo e sei dentro.</p>
      </>
    );

  return (
    <>
      <h1 className="font-display text-3xl font-bold text-abete">Crea il tuo spazio coach</h1>
      <p className="mb-6 mt-1 text-roccia">Clienti, programmi e progressi in un unico posto.</p>
      <form action={registra} className="space-y-4">
        <Campo etichetta="Nome e cognome" nome="nome" autoComplete="name" obbligatorio />
        <Campo etichetta="Email" nome="email" type="email" autoComplete="email" obbligatorio />
        <Campo etichetta="Password" nome="password" type="password" autoComplete="new-password" minLength={8} aiuto="Almeno 8 caratteri." obbligatorio />
        <Avviso>{errore}</Avviso>
        <Bottone type="submit" disabled={attesa} className="w-full">
          {attesa ? "Creo l'account…" : "Crea account"}
        </Bottone>
      </form>
      <p className="mt-8 text-center text-sm text-roccia">
        Hai già un account?{" "}
        <Link href="/accedi" className="font-medium text-abete underline">
          Accedi
        </Link>
      </p>
    </>
  );
}
