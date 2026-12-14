import Link from "next/link";
import { Etichetta, Scheda, Vuoto } from "@/components/ui";
import { AssegnaProgramma } from "@/components/programmi/assegna";
import { richiediCoach } from "@/lib/auth";
import { programmaInCorso, storicoPesi, type Seduta } from "@/lib/allenamento-server";
import { dataBreve, giorniFa, oggiISO } from "@/lib/domain/clienti";
import { STATI_PROGRAMMA, contaWorkout, prossimoWorkout } from "@/lib/domain/programmi";

// Scheda "Allenamento" del cliente lato coach.
export async function AllenamentoCliente({ clientId }: { clientId: string }) {
  const { supabase } = await richiediCoach();
  const settimanaFa = giorniFa(7);
  const meseFa = giorniFa(30);
  const [inCorso, { data: programmi }, { data: libreria }, { data: sedute }, { data: dolori }, pesi] = await Promise.all([
    programmaInCorso(supabase, clientId),
    supabase.from("programs").select("id, name, status, start_date").eq("client_id", clientId).order("start_date", { ascending: false }),
    supabase.from("programs").select("id, name, is_template").is("client_id", null).order("name"),
    supabase.from("workout_sessions").select("*").eq("client_id", clientId).order("started_at", { ascending: false }).limit(20).returns<Seduta[]>(),
    supabase.from("pain_reports").select("id, body_part, intensity, note, created_at").eq("client_id", clientId).gte("created_at", meseFa).order("created_at", { ascending: false }),
    storicoPesi(supabase, clientId),
  ]);
  const recenti = (sedute ?? []).filter((s) => s.started_at >= settimanaFa);
  const fatte7 = recenti.filter((s) => s.completed_at && !s.skipped).length;
  const saltate7 = recenti.filter((s) => s.skipped).length;
  const prossimo = inCorso ? prossimoWorkout(inCorso.struttura, inCorso.fatti) : null;

  return (
    <div className="grid gap-5 lg:grid-cols-3">
      <div className="space-y-5 lg:col-span-2">
        <Scheda titolo="Programma in corso">
          {inCorso ? (
            <div className="space-y-3">
              <Link href={`/coach/programmi/${inCorso.programma.id}`} className="font-display text-xl text-abete hover:underline">
                {inCorso.programma.name}
              </Link>
              <p className="text-sm text-roccia">
                Dal {dataBreve(inCorso.programma.start_date)} · {inCorso.fatti.size} di {contaWorkout(inCorso.struttura)} allenamenti
                {prossimo && ` · prossimo: ${prossimo.workout.name || "workout"} (sett. ${prossimo.week.position})`}
              </p>
              <dl className="grid grid-cols-3 gap-3">
                {[
                  ["Fatti (7 gg)", fatte7],
                  ["Saltati (7 gg)", saltate7],
                  ["Ultimo", sedute?.find((s) => s.completed_at && !s.skipped) ? dataBreve(sedute.find((s) => s.completed_at && !s.skipped)!.started_at) : "–"],
                ].map(([n, v]) => (
                  <div key={n as string} className="rounded-xl bg-morbido p-3">
                    <dt className="eyebrow">{n}</dt>
                    <dd className="mt-1 font-mono text-lg text-abete">{v}</dd>
                  </div>
                ))}
              </dl>
            </div>
          ) : (
            <p className="text-sm text-roccia">Nessun programma attivo. Assegnane uno qui accanto.</p>
          )}
        </Scheda>

        <Scheda titolo="Ultimi allenamenti">
          {(sedute ?? []).length === 0 ? (
            <p className="text-sm text-roccia">Ancora nessuna seduta registrata.</p>
          ) : (
            <ul className="divide-y divide-dolomia text-sm">
              {sedute!.map((s) => (
                <li key={s.id}>
                  <Link href={`/coach/allenamenti/${s.id}`} className="flex items-center justify-between gap-3 py-2 hover:text-abete">
                    <span>
                      <span className="font-medium text-abete">{s.workout_name || "Allenamento"}</span>
                      {s.week_position && <span className="text-roccia"> · sett. {s.week_position}</span>}
                    </span>
                    <span className="flex items-center gap-2 font-mono text-xs text-roccia">
                      {s.perceived_difficulty && `RPE sessione ${s.perceived_difficulty}`}
                      {s.skipped ? <Etichetta colore="var(--larice)">Saltato</Etichetta> : !s.completed_at ? <Etichetta>In corso</Etichetta> : null}
                      {dataBreve(s.started_at)}
                    </span>
                  </Link>
                </li>
              ))}
            </ul>
          )}
        </Scheda>

        <Scheda titolo="Storico pesi">
          {pesi.length === 0 ? (
            <p className="text-sm text-roccia">Comparirà quando il cliente registra le prime serie.</p>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-left text-sm">
                <thead className="font-mono text-xs uppercase text-roccia">
                  <tr>
                    <th className="py-1">Esercizio</th>
                    <th className="py-1">Ultimo</th>
                    <th className="py-1">Massimale stimato</th>
                    <th className="py-1">Andamento</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-dolomia">
                  {pesi.map((e) => {
                    const ultimo = e.punti.at(-1)!;
                    const stime = e.punti.map((p) => p.stima).filter((x): x is number => x != null);
                    const delta = stime.length > 1 ? Math.round((stime.at(-1)! - stime[0]) * 10) / 10 : null;
                    return (
                      <tr key={e.id}>
                        <td className="py-2 text-abete">{e.nome}</td>
                        <td className="py-2 font-mono">
                          {ultimo.kg}×{ultimo.reps}
                        </td>
                        <td className="py-2 font-mono">{ultimo.stima ?? "–"}</td>
                        <td className="py-2 font-mono text-xs">{delta == null ? "–" : `${delta > 0 ? "+" : ""}${delta} kg in ${e.punti.length} sedute`}</td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          )}
        </Scheda>
      </div>

      <div className="space-y-5">
        <Scheda titolo="Assegna un programma">
          {(libreria ?? []).length === 0 ? (
            <Vuoto titolo="Libreria vuota">
              <Link href="/coach/programmi/nuovo" className="text-abete underline">
                Crea un programma
              </Link>
            </Vuoto>
          ) : (
            <AssegnaProgramma
              clienteFisso={clientId}
              clienti={[]}
              oggi={oggiISO()}
              programmi={(libreria ?? []).map((p) => [p.id, p.is_template ? `Modello · ${p.name}` : p.name] as [string, string])}
            />
          )}
        </Scheda>

        <Scheda titolo="Dolori segnalati (30 gg)">
          {(dolori ?? []).length === 0 ? (
            <p className="text-sm text-roccia">Nessuna segnalazione.</p>
          ) : (
            <ul className="space-y-2 text-sm">
              {dolori!.map((d) => (
                <li key={d.id} className="rounded-lg bg-morbido p-3">
                  <p className="font-medium text-abete">
                    {d.body_part} · <span className="font-mono">{d.intensity}/10</span>
                  </p>
                  {d.note && <p className="text-roccia">{d.note}</p>}
                  <p className="font-mono text-xs text-roccia">{dataBreve(d.created_at)}</p>
                </li>
              ))}
            </ul>
          )}
        </Scheda>

        <Scheda titolo="Storico programmi">
          {(programmi ?? []).length === 0 ? (
            <p className="text-sm text-roccia">Nessun programma assegnato.</p>
          ) : (
            <ul className="space-y-2 text-sm">
              {programmi!.map((p) => (
                <li key={p.id} className="flex items-center justify-between gap-2">
                  <Link href={`/coach/programmi/${p.id}`} className="text-abete hover:underline">
                    {p.name}
                  </Link>
                  <span className="whitespace-nowrap font-mono text-xs text-roccia">
                    {STATI_PROGRAMMA[p.status as keyof typeof STATI_PROGRAMMA]} · {dataBreve(p.start_date)}
                  </span>
                </li>
              ))}
            </ul>
          )}
        </Scheda>
      </div>
    </div>
  );
}
