import Link from "next/link";
import { Suspense } from "react";
import { supabaseServer } from "@/lib/supabase/server";
import { Caricamento } from "@/components/ui";
import { FormInvito } from "./form";

export const metadata = { title: "Invito" };

export default function Invito({ params }: PageProps<"/invito/[token]">) {
  return (
    <Suspense fallback={<Caricamento righe={2} />}>
      <ContenutoInvito params={params} />
    </Suspense>
  );
}

async function ContenutoInvito({ params }: { params: PageProps<"/invito/[token]">["params"] }) {
  const { token } = await params;
  const supabase = await supabaseServer();
  const { data } = await supabase.rpc("invite_preview", { invite_token: token });
  const invito = (data as { first_name: string; email: string; coach_name: string }[] | null)?.[0];
  if (!invito)
    return (
      <>
        <h1 className="font-display text-3xl font-bold text-abete">Invito non valido</h1>
        <p className="mt-2 text-roccia">Il link è scaduto o è già stato usato. Chiedi al tuo coach di mandartene uno nuovo.</p>
        <p className="mt-6">
          <Link href="/accedi" className="font-medium text-abete underline">
            Hai già un account? Accedi
          </Link>
        </p>
      </>
    );
  return (
    <>
      <h1 className="font-display text-3xl font-bold text-abete">Ciao {invito.first_name}</h1>
      <p className="mb-6 mt-1 text-roccia">
        {invito.coach_name || "Il tuo coach"} ti ha invitato nella sua app. Scegli una password e iniziamo.
      </p>
      <FormInvito token={token} email={invito.email} nome={invito.first_name} />
    </>
  );
}
