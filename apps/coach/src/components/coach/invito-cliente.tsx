"use client";
import { useState, useTransition } from "react";
import { Bottone } from "@/components/ui";
import { creaInvito, impostaAttivo } from "@/lib/azioni/clienti";

export function InvitoCliente({ clientId, collegato, haInvito }: { clientId: string; collegato: boolean; haInvito: boolean }) {
  const [link, setLink] = useState("");
  const [msg, setMsg] = useState("");
  const [attesa, avvia] = useTransition();

  if (collegato) return <p className="text-sm text-ok">Il cliente usa l&apos;app.</p>;

  return (
    <div className="space-y-2">
      <p className="text-sm text-roccia">{haInvito ? "Invito creato, il cliente non si è ancora registrato." : "Il cliente non ha ancora l'app."}</p>
      {link ? (
        <div className="flex gap-2">
          <input readOnly value={link} className="h-10 w-full rounded-lg border border-dolomia bg-morbido px-3 font-mono text-xs" aria-label="Link d'invito" />
          <Bottone
            variante="secondario"
            onClick={async () => {
              await navigator.clipboard.writeText(link);
              setMsg("Copiato.");
            }}
          >
            Copia
          </Bottone>
        </div>
      ) : (
        <Bottone
          variante="secondario"
          disabled={attesa}
          onClick={() =>
            avvia(async () => {
              const r = await creaInvito(clientId);
              if (r.link) setLink(r.link);
              else setMsg(r.errore ?? "");
            })
          }
        >
          {haInvito ? "Nuovo link d'invito" : "Crea link d'invito"}
        </Bottone>
      )}
      {msg && <p className="text-xs text-roccia">{msg}</p>}
      {link && <p className="text-xs text-roccia">Mandalo su WhatsApp o per email: vale 14 giorni.</p>}
    </div>
  );
}

export function AttivaCliente({ clientId, attivo }: { clientId: string; attivo: boolean }) {
  const [attesa, avvia] = useTransition();
  const [msg, setMsg] = useState("");
  return (
    <span className="inline-flex items-center gap-2">
      <Bottone
        variante={attivo ? "pericolo" : "secondario"}
        disabled={attesa}
        onClick={() =>
          avvia(async () => {
            if (attivo && !confirm("Disattivare il cliente? Non potrà più entrare nell'app finché non lo riattivi.")) return;
            const r = await impostaAttivo(clientId, !attivo);
            setMsg(r?.errore ?? "");
          })
        }
      >
        {attivo ? "Disattiva" : "Riattiva"}
      </Bottone>
      {msg && <span className="text-xs text-errore">{msg}</span>}
    </span>
  );
}
