// Genera supabase/seed.sql dalla libreria di base (supabase/seed/base-exercises.json).
// Uso: node scripts/generate-seed.mjs
import { readFileSync, writeFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { dirname, join } from "node:path";

const root = join(dirname(fileURLToPath(import.meta.url)), "..");
const rows = JSON.parse(readFileSync(join(root, "supabase/seed/base-exercises.json"), "utf8"));
const q = (v) => (v === null ? "null" : `'${String(v).replaceAll("'", "''")}'`);

let sql = "-- Generato da scripts/generate-seed.mjs: non modificare a mano.\n";
sql += "-- Libreria esercizi di base MP Coaching (coach_id null).\n\n";
for (const [name, movement, equipment, pattern, primary, secondary] of rows) {
  sql += `with e as (\n  insert into public.exercises (coach_id, name, movement_type, equipment, pattern)\n`;
  sql += `  values (null, ${q(name)}, ${q(movement)}, ${q(equipment)}, ${q(pattern)})\n`;
  sql += `  on conflict do nothing returning id\n)\n`;
  const muscles = [[primary, 1], ...secondary.map((m) => [m, 0.5])];
  sql += `insert into public.exercise_muscles (exercise_id, muscle_group, volume)\nselect e.id, m.g, m.v from e, (values ${muscles
    .map(([g, v]) => `(${q(g)}, ${v})`)
    .join(", ")}) as m(g, v);\n\n`;
}
writeFileSync(join(root, "supabase/seed.sql"), sql);
console.log(`seed.sql: ${rows.length} esercizi`);
