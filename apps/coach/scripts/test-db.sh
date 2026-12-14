#!/usr/bin/env bash
# Verifica migrazioni, seed e sicurezza (RLS) su un Postgres locale, in un database usa e getta.
# Usa le variabili standard di Postgres (PGHOST, PGUSER, PGPASSWORD). Esempio in locale:
#   sudo -u postgres scripts/test-db.sh
set -euo pipefail
cd "$(dirname "$0")/.."
DB="mp_coach_test_$$"
createdb "$DB"
trap 'dropdb "$DB"' EXIT
PSQL=(psql -v ON_ERROR_STOP=1 -q -X -d "$DB")
"${PSQL[@]}" -f supabase/tests/00_stub_supabase.sql
for f in supabase/migrations/*.sql; do "${PSQL[@]}" -f "$f"; done
"${PSQL[@]}" -f supabase/seed.sql
for t in supabase/tests/[1-9]*.sql; do "${PSQL[@]}" -f "$t" >/dev/null; done
echo "Migrazioni, seed e sicurezza: tutti i test passati"
