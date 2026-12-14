import { Suspense } from "react";
import { Caricamento, Scheda } from "@/components/ui";
import { richiediCliente } from "@/lib/auth";
import { nomeCompleto } from "@/lib/domain/clienti";
import { esci } from "@/lib/azioni/sessione";

export const metadata = { title: "Profilo" };

export default function Profilo() {
  return (
    <Suspense fallback={<Caricamento righe={2} />}>
      <Contenuto />
    </Suspense>
  );
}

async function Contenuto() {
  const { cliente, coach } = await richiediCliente();
  return (
    <>
      <h1 className="font-display text-3xl font-bold text-abete">{nomeCompleto(cliente)}</h1>
      <p className="mt-1 text-roccia">{cliente.email}</p>
      <Scheda titolo="Il tuo coach" className="mt-6">
        <p className="font-medium text-abete">{coach?.display_name}</p>
        <p className="text-sm text-roccia">{coach?.business_name}</p>
      </Scheda>
      <form action={esci} className="mt-6">
        <button className="text-sm text-roccia underline">Esci</button>
      </form>
    </>
  );
}
