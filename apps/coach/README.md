# MP Coaching · app coach

Pannello web per il coach e app installabile per i clienti (PWA). Obiettivo: tutte le funzioni di un gestionale per personal trainer completo, con il metodo e l'identità di MP Coaching.

**Stack:** Next.js 16 (App Router, Server Functions), Supabase (Postgres con RLS, login, storage), Tailwind CSS 4. Più avanti: Stripe, API di Claude, Capacitor per gli store.

## Fasi

| Fase | Contenuto | Stato |
| --- | --- | --- |
| 1 | Login coach e cliente, invito, clienti (anagrafica, tipologie, azioni, dati clinici, eventi, file), libreria esercizi con video e alternative | in corso |
| 2 | Programmi di allenamento completi e app cliente che registra le serie | |
| 3 | Questionari, check giornalieri, metriche, foto, obiettivi, chat, notifiche | |
| 4 | Nutrizione: alimenti, ricette, piani, macro, integrazioni, visite | |
| 5 | Pagamenti Stripe, pacchetti, prenotazioni, agenda, bacheca, sito | |
| 6 | Automazioni, segnali, assistente IA | |
| 7 | App negli store e wearable | |

## Avvio in locale

1. Crea un progetto su [Supabase](https://supabase.com) (piano gratuito).
2. Applica il database: `supabase link --project-ref <ref>` e `supabase db push` (cartella `supabase/migrations`), poi carica la libreria di base con `psql "<connection string>" -f supabase/seed.sql`.
3. Copia `.env.example` in `.env.local` e inserisci URL e chiave pubblica del progetto.
4. In Supabase → Authentication → URL Configuration aggiungi `http://localhost:3000/auth/callback` tra i redirect.
5. `npm install` e `npm run dev`, poi apri http://localhost:3000 e registrati come coach.

## Controlli

```
npm run lint        # ESLint
npm run typecheck   # tipi delle route e TypeScript
npm test            # test di dominio (Vitest)
npm run test:db     # migrazioni + seed + sicurezza RLS su un Postgres locale (PGHOST, PGUSER...)
npm run build
```

## Regole del progetto

- Ogni tabella ha Row Level Security: il coach vede solo i suoi dati, il cliente solo i propri. I test in `supabase/tests/10_rls.sql` lo verificano.
- Ogni Server Function richiama `richiediCoach()` o `richiediCliente()` (`src/lib/auth.ts`) prima di toccare dati.
- I file grandi (video fino a 50 MB) vanno dal browser direttamente nello storage; il server registra solo il percorso dopo averlo controllato.
- Con Cache Components attivo, tutto ciò che legge la sessione sta dentro un `<Suspense>`.
- Testi dell'interfaccia in italiano, nel tono di voce di Michele; colori e font dal brand (`src/app/globals.css`).
- La libreria di base si modifica in `supabase/seed/base-exercises.json`, poi `npm run seed` rigenera `supabase/seed.sql`.
