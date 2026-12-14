"use client";
import { useActionState, type ReactNode } from "react";
import { useFormStatus } from "react-dom";
import { Avviso, Bottone } from "./ui";
import type { StatoForm } from "@/lib/form";

type Azione = (stato: StatoForm, fd: FormData) => Promise<StatoForm>;

// Form collegato a una Server Function: mostra errori e conferme sotto i campi.
export function FormAzione({
  azione,
  children,
  className,
  etichetta = "Salva",
  variante,
}: {
  azione: Azione;
  children: ReactNode;
  className?: string;
  etichetta?: string;
  variante?: "primario" | "secondario" | "pericolo";
}) {
  const [stato, esegui] = useActionState(azione, undefined);
  return (
    <form action={esegui} className={className ?? "space-y-4"}>
      {children}
      <Avviso>{stato?.errore}</Avviso>
      <Avviso tipo="ok">{stato?.ok}</Avviso>
      <InviaForm variante={variante}>{etichetta}</InviaForm>
    </form>
  );
}

export function InviaForm({ children, variante, className }: { children: ReactNode; variante?: "primario" | "secondario" | "pericolo" | "fantasma"; className?: string }) {
  const { pending } = useFormStatus();
  return (
    <Bottone type="submit" disabled={pending} variante={variante} className={className}>
      {pending ? "Un momento…" : children}
    </Bottone>
  );
}
