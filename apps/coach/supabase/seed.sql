-- Generato da scripts/generate-seed.mjs: non modificare a mano.
-- Libreria esercizi di base MP Coaching (coach_id null).

with e as (
  insert into public.exercises (coach_id, name, movement_type, equipment, pattern)
  values (null, 'Squat con bilanciere', 'compound', 'barbell', 'squat')
  on conflict do nothing returning id
)
insert into public.exercise_muscles (exercise_id, muscle_group, volume)
select e.id, m.g, m.v from e, (values ('quads', 1), ('glutes', 0.5), ('adductors', 0.5)) as m(g, v);

with e as (
  insert into public.exercises (coach_id, name, movement_type, equipment, pattern)
  values (null, 'Squat al multipower', 'compound', 'machine', 'squat')
  on conflict do nothing returning id
)
insert into public.exercise_muscles (exercise_id, muscle_group, volume)
select e.id, m.g, m.v from e, (values ('quads', 1), ('glutes', 0.5)) as m(g, v);

with e as (
  insert into public.exercises (coach_id, name, movement_type, equipment, pattern)
  values (null, 'Front squat con bilanciere', 'compound', 'barbell', 'squat')
  on conflict do nothing returning id
)
insert into public.exercise_muscles (exercise_id, muscle_group, volume)
select e.id, m.g, m.v from e, (values ('quads', 1), ('glutes', 0.5), ('abs', 0.5)) as m(g, v);

with e as (
  insert into public.exercises (coach_id, name, movement_type, equipment, pattern)
  values (null, 'Goblet squat', 'compound', 'dumbbell_kettlebell', 'squat')
  on conflict do nothing returning id
)
insert into public.exercise_muscles (exercise_id, muscle_group, volume)
select e.id, m.g, m.v from e, (values ('quads', 1), ('glutes', 0.5)) as m(g, v);

with e as (
  insert into public.exercises (coach_id, name, movement_type, equipment, pattern)
  values (null, 'Leg press 45°', 'compound', 'machine', 'squat')
  on conflict do nothing returning id
)
insert into public.exercise_muscles (exercise_id, muscle_group, volume)
select e.id, m.g, m.v from e, (values ('quads', 1), ('glutes', 0.5), ('adductors', 0.5)) as m(g, v);

with e as (
  insert into public.exercises (coach_id, name, movement_type, equipment, pattern)
  values (null, 'Pendulum squat', 'compound', 'machine', 'squat')
  on conflict do nothing returning id
)
insert into public.exercise_muscles (exercise_id, muscle_group, volume)
select e.id, m.g, m.v from e, (values ('quads', 1), ('glutes', 0.5)) as m(g, v);

with e as (
  insert into public.exercises (coach_id, name, movement_type, equipment, pattern)
  values (null, 'Belt squat', 'compound', 'machine', 'squat')
  on conflict do nothing returning id
)
insert into public.exercise_muscles (exercise_id, muscle_group, volume)
select e.id, m.g, m.v from e, (values ('quads', 1), ('glutes', 0.5)) as m(g, v);

with e as (
  insert into public.exercises (coach_id, name, movement_type, equipment, pattern)
  values (null, 'Leg extension', 'isolation', 'machine', null)
  on conflict do nothing returning id
)
insert into public.exercise_muscles (exercise_id, muscle_group, volume)
select e.id, m.g, m.v from e, (values ('quads', 1)) as m(g, v);

with e as (
  insert into public.exercises (coach_id, name, movement_type, equipment, pattern)
  values (null, 'Affondi con manubri', 'compound', 'dumbbell_kettlebell', 'lunge')
  on conflict do nothing returning id
)
insert into public.exercise_muscles (exercise_id, muscle_group, volume)
select e.id, m.g, m.v from e, (values ('quads', 1), ('glutes', 0.5), ('adductors', 0.5)) as m(g, v);

with e as (
  insert into public.exercises (coach_id, name, movement_type, equipment, pattern)
  values (null, 'Affondi in camminata con manubri', 'compound', 'dumbbell_kettlebell', 'lunge')
  on conflict do nothing returning id
)
insert into public.exercise_muscles (exercise_id, muscle_group, volume)
select e.id, m.g, m.v from e, (values ('glutes', 1), ('quads', 0.5), ('adductors', 0.5)) as m(g, v);

with e as (
  insert into public.exercises (coach_id, name, movement_type, equipment, pattern)
  values (null, 'Split squat bulgaro con manubri', 'compound', 'dumbbell_kettlebell', 'lunge')
  on conflict do nothing returning id
)
insert into public.exercise_muscles (exercise_id, muscle_group, volume)
select e.id, m.g, m.v from e, (values ('quads', 1), ('glutes', 0.5), ('adductors', 0.5)) as m(g, v);

with e as (
  insert into public.exercises (coach_id, name, movement_type, equipment, pattern)
  values (null, 'Step up su panca con manubri', 'compound', 'dumbbell_kettlebell', 'lunge')
  on conflict do nothing returning id
)
insert into public.exercise_muscles (exercise_id, muscle_group, volume)
select e.id, m.g, m.v from e, (values ('glutes', 1), ('quads', 0.5)) as m(g, v);

with e as (
  insert into public.exercises (coach_id, name, movement_type, equipment, pattern)
  values (null, 'Stacco da terra con bilanciere', 'compound', 'barbell', 'hinge')
  on conflict do nothing returning id
)
insert into public.exercise_muscles (exercise_id, muscle_group, volume)
select e.id, m.g, m.v from e, (values ('hamstrings', 1), ('glutes', 0.5), ('lats', 0.5), ('traps', 0.5)) as m(g, v);

with e as (
  insert into public.exercises (coach_id, name, movement_type, equipment, pattern)
  values (null, 'Stacco sumo con bilanciere', 'compound', 'barbell', 'hinge')
  on conflict do nothing returning id
)
insert into public.exercise_muscles (exercise_id, muscle_group, volume)
select e.id, m.g, m.v from e, (values ('glutes', 1), ('hamstrings', 0.5), ('adductors', 0.5), ('quads', 0.5)) as m(g, v);

with e as (
  insert into public.exercises (coach_id, name, movement_type, equipment, pattern)
  values (null, 'Stacco rumeno con bilanciere', 'compound', 'barbell', 'hinge')
  on conflict do nothing returning id
)
insert into public.exercise_muscles (exercise_id, muscle_group, volume)
select e.id, m.g, m.v from e, (values ('hamstrings', 1), ('glutes', 0.5)) as m(g, v);

with e as (
  insert into public.exercises (coach_id, name, movement_type, equipment, pattern)
  values (null, 'Stacco rumeno con manubri', 'compound', 'dumbbell_kettlebell', 'hinge')
  on conflict do nothing returning id
)
insert into public.exercise_muscles (exercise_id, muscle_group, volume)
select e.id, m.g, m.v from e, (values ('hamstrings', 1), ('glutes', 0.5)) as m(g, v);

with e as (
  insert into public.exercises (coach_id, name, movement_type, equipment, pattern)
  values (null, 'Good morning con bilanciere', 'compound', 'barbell', 'hinge')
  on conflict do nothing returning id
)
insert into public.exercise_muscles (exercise_id, muscle_group, volume)
select e.id, m.g, m.v from e, (values ('hamstrings', 1), ('glutes', 0.5)) as m(g, v);

with e as (
  insert into public.exercises (coach_id, name, movement_type, equipment, pattern)
  values (null, 'Hip thrust con bilanciere', 'compound', 'barbell', 'hinge')
  on conflict do nothing returning id
)
insert into public.exercise_muscles (exercise_id, muscle_group, volume)
select e.id, m.g, m.v from e, (values ('glutes', 1), ('hamstrings', 0.5)) as m(g, v);

with e as (
  insert into public.exercises (coach_id, name, movement_type, equipment, pattern)
  values (null, 'Hip thrust alla macchina', 'compound', 'machine', 'hinge')
  on conflict do nothing returning id
)
insert into public.exercise_muscles (exercise_id, muscle_group, volume)
select e.id, m.g, m.v from e, (values ('glutes', 1), ('hamstrings', 0.5)) as m(g, v);

with e as (
  insert into public.exercises (coach_id, name, movement_type, equipment, pattern)
  values (null, 'Glute bridge con bilanciere', 'isolation', 'barbell', 'hinge')
  on conflict do nothing returning id
)
insert into public.exercise_muscles (exercise_id, muscle_group, volume)
select e.id, m.g, m.v from e, (values ('glutes', 1)) as m(g, v);

with e as (
  insert into public.exercises (coach_id, name, movement_type, equipment, pattern)
  values (null, 'Iperestensioni a 45°', 'compound', 'bodyweight', 'hinge')
  on conflict do nothing returning id
)
insert into public.exercise_muscles (exercise_id, muscle_group, volume)
select e.id, m.g, m.v from e, (values ('hamstrings', 1), ('glutes', 0.5)) as m(g, v);

with e as (
  insert into public.exercises (coach_id, name, movement_type, equipment, pattern)
  values (null, 'Leg curl da seduto', 'isolation', 'machine', null)
  on conflict do nothing returning id
)
insert into public.exercise_muscles (exercise_id, muscle_group, volume)
select e.id, m.g, m.v from e, (values ('hamstrings', 1)) as m(g, v);

with e as (
  insert into public.exercises (coach_id, name, movement_type, equipment, pattern)
  values (null, 'Leg curl da sdraiato', 'isolation', 'machine', null)
  on conflict do nothing returning id
)
insert into public.exercise_muscles (exercise_id, muscle_group, volume)
select e.id, m.g, m.v from e, (values ('hamstrings', 1)) as m(g, v);

with e as (
  insert into public.exercises (coach_id, name, movement_type, equipment, pattern)
  values (null, 'Nordic curl', 'isolation', 'bodyweight', null)
  on conflict do nothing returning id
)
insert into public.exercise_muscles (exercise_id, muscle_group, volume)
select e.id, m.g, m.v from e, (values ('hamstrings', 1)) as m(g, v);

with e as (
  insert into public.exercises (coach_id, name, movement_type, equipment, pattern)
  values (null, 'Slanci al cavo per glutei', 'isolation', 'cable', null)
  on conflict do nothing returning id
)
insert into public.exercise_muscles (exercise_id, muscle_group, volume)
select e.id, m.g, m.v from e, (values ('glutes', 1)) as m(g, v);

with e as (
  insert into public.exercises (coach_id, name, movement_type, equipment, pattern)
  values (null, 'Abductor machine', 'isolation', 'machine', null)
  on conflict do nothing returning id
)
insert into public.exercise_muscles (exercise_id, muscle_group, volume)
select e.id, m.g, m.v from e, (values ('abductors', 1), ('glutes', 0.5)) as m(g, v);

with e as (
  insert into public.exercises (coach_id, name, movement_type, equipment, pattern)
  values (null, 'Adductor machine', 'isolation', 'machine', null)
  on conflict do nothing returning id
)
insert into public.exercise_muscles (exercise_id, muscle_group, volume)
select e.id, m.g, m.v from e, (values ('adductors', 1)) as m(g, v);

with e as (
  insert into public.exercises (coach_id, name, movement_type, equipment, pattern)
  values (null, 'Calf raise in piedi alla macchina', 'isolation', 'machine', null)
  on conflict do nothing returning id
)
insert into public.exercise_muscles (exercise_id, muscle_group, volume)
select e.id, m.g, m.v from e, (values ('calves', 1)) as m(g, v);

with e as (
  insert into public.exercises (coach_id, name, movement_type, equipment, pattern)
  values (null, 'Calf raise da seduto', 'isolation', 'machine', null)
  on conflict do nothing returning id
)
insert into public.exercise_muscles (exercise_id, muscle_group, volume)
select e.id, m.g, m.v from e, (values ('calves', 1)) as m(g, v);

with e as (
  insert into public.exercises (coach_id, name, movement_type, equipment, pattern)
  values (null, 'Calf alla leg press', 'isolation', 'machine', null)
  on conflict do nothing returning id
)
insert into public.exercise_muscles (exercise_id, muscle_group, volume)
select e.id, m.g, m.v from e, (values ('calves', 1)) as m(g, v);

with e as (
  insert into public.exercises (coach_id, name, movement_type, equipment, pattern)
  values (null, 'Panca piana con bilanciere', 'compound', 'barbell', 'horizontal_push')
  on conflict do nothing returning id
)
insert into public.exercise_muscles (exercise_id, muscle_group, volume)
select e.id, m.g, m.v from e, (values ('chest', 1), ('triceps', 0.5), ('shoulders', 0.5)) as m(g, v);

with e as (
  insert into public.exercises (coach_id, name, movement_type, equipment, pattern)
  values (null, 'Panca inclinata con bilanciere', 'compound', 'barbell', 'horizontal_push')
  on conflict do nothing returning id
)
insert into public.exercise_muscles (exercise_id, muscle_group, volume)
select e.id, m.g, m.v from e, (values ('chest', 1), ('shoulders', 0.5), ('triceps', 0.5)) as m(g, v);

with e as (
  insert into public.exercises (coach_id, name, movement_type, equipment, pattern)
  values (null, 'Panca piana con manubri', 'compound', 'dumbbell_kettlebell', 'horizontal_push')
  on conflict do nothing returning id
)
insert into public.exercise_muscles (exercise_id, muscle_group, volume)
select e.id, m.g, m.v from e, (values ('chest', 1), ('triceps', 0.5), ('shoulders', 0.5)) as m(g, v);

with e as (
  insert into public.exercises (coach_id, name, movement_type, equipment, pattern)
  values (null, 'Panca inclinata con manubri', 'compound', 'dumbbell_kettlebell', 'horizontal_push')
  on conflict do nothing returning id
)
insert into public.exercise_muscles (exercise_id, muscle_group, volume)
select e.id, m.g, m.v from e, (values ('chest', 1), ('shoulders', 0.5), ('triceps', 0.5)) as m(g, v);

with e as (
  insert into public.exercises (coach_id, name, movement_type, equipment, pattern)
  values (null, 'Panca inclinata al multipower', 'compound', 'machine', 'horizontal_push')
  on conflict do nothing returning id
)
insert into public.exercise_muscles (exercise_id, muscle_group, volume)
select e.id, m.g, m.v from e, (values ('chest', 1), ('shoulders', 0.5), ('triceps', 0.5)) as m(g, v);

with e as (
  insert into public.exercises (coach_id, name, movement_type, equipment, pattern)
  values (null, 'Chest press', 'compound', 'machine', 'horizontal_push')
  on conflict do nothing returning id
)
insert into public.exercise_muscles (exercise_id, muscle_group, volume)
select e.id, m.g, m.v from e, (values ('chest', 1), ('triceps', 0.5), ('shoulders', 0.5)) as m(g, v);

with e as (
  insert into public.exercises (coach_id, name, movement_type, equipment, pattern)
  values (null, 'Dip alle parallele', 'compound', 'bodyweight', 'vertical_push')
  on conflict do nothing returning id
)
insert into public.exercise_muscles (exercise_id, muscle_group, volume)
select e.id, m.g, m.v from e, (values ('chest', 1), ('triceps', 0.5), ('shoulders', 0.5)) as m(g, v);

with e as (
  insert into public.exercises (coach_id, name, movement_type, equipment, pattern)
  values (null, 'Piegamenti sulle braccia', 'compound', 'bodyweight', 'horizontal_push')
  on conflict do nothing returning id
)
insert into public.exercise_muscles (exercise_id, muscle_group, volume)
select e.id, m.g, m.v from e, (values ('chest', 1), ('triceps', 0.5), ('shoulders', 0.5)) as m(g, v);

with e as (
  insert into public.exercises (coach_id, name, movement_type, equipment, pattern)
  values (null, 'Croci con manubri su panca piana', 'isolation', 'dumbbell_kettlebell', null)
  on conflict do nothing returning id
)
insert into public.exercise_muscles (exercise_id, muscle_group, volume)
select e.id, m.g, m.v from e, (values ('chest', 1)) as m(g, v);

with e as (
  insert into public.exercises (coach_id, name, movement_type, equipment, pattern)
  values (null, 'Croci ai cavi', 'isolation', 'cable', null)
  on conflict do nothing returning id
)
insert into public.exercise_muscles (exercise_id, muscle_group, volume)
select e.id, m.g, m.v from e, (values ('chest', 1)) as m(g, v);

with e as (
  insert into public.exercises (coach_id, name, movement_type, equipment, pattern)
  values (null, 'Pectoral machine', 'isolation', 'machine', null)
  on conflict do nothing returning id
)
insert into public.exercise_muscles (exercise_id, muscle_group, volume)
select e.id, m.g, m.v from e, (values ('chest', 1)) as m(g, v);

with e as (
  insert into public.exercises (coach_id, name, movement_type, equipment, pattern)
  values (null, 'Military press con bilanciere', 'compound', 'barbell', 'vertical_push')
  on conflict do nothing returning id
)
insert into public.exercise_muscles (exercise_id, muscle_group, volume)
select e.id, m.g, m.v from e, (values ('shoulders', 1), ('triceps', 0.5)) as m(g, v);

with e as (
  insert into public.exercises (coach_id, name, movement_type, equipment, pattern)
  values (null, 'Shoulder press con manubri', 'compound', 'dumbbell_kettlebell', 'vertical_push')
  on conflict do nothing returning id
)
insert into public.exercise_muscles (exercise_id, muscle_group, volume)
select e.id, m.g, m.v from e, (values ('shoulders', 1), ('triceps', 0.5)) as m(g, v);

with e as (
  insert into public.exercises (coach_id, name, movement_type, equipment, pattern)
  values (null, 'Shoulder press alla macchina', 'compound', 'machine', 'vertical_push')
  on conflict do nothing returning id
)
insert into public.exercise_muscles (exercise_id, muscle_group, volume)
select e.id, m.g, m.v from e, (values ('shoulders', 1), ('triceps', 0.5)) as m(g, v);

with e as (
  insert into public.exercises (coach_id, name, movement_type, equipment, pattern)
  values (null, 'Alzate laterali con manubri', 'isolation', 'dumbbell_kettlebell', null)
  on conflict do nothing returning id
)
insert into public.exercise_muscles (exercise_id, muscle_group, volume)
select e.id, m.g, m.v from e, (values ('shoulders', 1)) as m(g, v);

with e as (
  insert into public.exercises (coach_id, name, movement_type, equipment, pattern)
  values (null, 'Alzate laterali al cavo', 'isolation', 'cable', null)
  on conflict do nothing returning id
)
insert into public.exercise_muscles (exercise_id, muscle_group, volume)
select e.id, m.g, m.v from e, (values ('shoulders', 1)) as m(g, v);

with e as (
  insert into public.exercises (coach_id, name, movement_type, equipment, pattern)
  values (null, 'Alzate laterali alla macchina', 'isolation', 'machine', null)
  on conflict do nothing returning id
)
insert into public.exercise_muscles (exercise_id, muscle_group, volume)
select e.id, m.g, m.v from e, (values ('shoulders', 1)) as m(g, v);

with e as (
  insert into public.exercises (coach_id, name, movement_type, equipment, pattern)
  values (null, 'Alzate posteriori con manubri', 'isolation', 'dumbbell_kettlebell', null)
  on conflict do nothing returning id
)
insert into public.exercise_muscles (exercise_id, muscle_group, volume)
select e.id, m.g, m.v from e, (values ('shoulders', 1), ('traps', 0.5)) as m(g, v);

with e as (
  insert into public.exercises (coach_id, name, movement_type, equipment, pattern)
  values (null, 'Reverse pec deck', 'isolation', 'machine', null)
  on conflict do nothing returning id
)
insert into public.exercise_muscles (exercise_id, muscle_group, volume)
select e.id, m.g, m.v from e, (values ('shoulders', 1), ('traps', 0.5)) as m(g, v);

with e as (
  insert into public.exercises (coach_id, name, movement_type, equipment, pattern)
  values (null, 'Face pull al cavo', 'isolation', 'cable', 'horizontal_pull')
  on conflict do nothing returning id
)
insert into public.exercise_muscles (exercise_id, muscle_group, volume)
select e.id, m.g, m.v from e, (values ('shoulders', 1), ('traps', 0.5)) as m(g, v);

with e as (
  insert into public.exercises (coach_id, name, movement_type, equipment, pattern)
  values (null, 'Trazioni alla sbarra presa prona', 'compound', 'bodyweight', 'vertical_pull')
  on conflict do nothing returning id
)
insert into public.exercise_muscles (exercise_id, muscle_group, volume)
select e.id, m.g, m.v from e, (values ('lats', 1), ('biceps', 0.5), ('traps', 0.5)) as m(g, v);

with e as (
  insert into public.exercises (coach_id, name, movement_type, equipment, pattern)
  values (null, 'Trazioni presa neutra', 'compound', 'bodyweight', 'vertical_pull')
  on conflict do nothing returning id
)
insert into public.exercise_muscles (exercise_id, muscle_group, volume)
select e.id, m.g, m.v from e, (values ('lats', 1), ('biceps', 0.5), ('traps', 0.5)) as m(g, v);

with e as (
  insert into public.exercises (coach_id, name, movement_type, equipment, pattern)
  values (null, 'Trazioni assistite alla macchina', 'compound', 'machine', 'vertical_pull')
  on conflict do nothing returning id
)
insert into public.exercise_muscles (exercise_id, muscle_group, volume)
select e.id, m.g, m.v from e, (values ('lats', 1), ('biceps', 0.5), ('traps', 0.5)) as m(g, v);

with e as (
  insert into public.exercises (coach_id, name, movement_type, equipment, pattern)
  values (null, 'Lat machine presa larga', 'compound', 'cable', 'vertical_pull')
  on conflict do nothing returning id
)
insert into public.exercise_muscles (exercise_id, muscle_group, volume)
select e.id, m.g, m.v from e, (values ('lats', 1), ('biceps', 0.5), ('traps', 0.5)) as m(g, v);

with e as (
  insert into public.exercises (coach_id, name, movement_type, equipment, pattern)
  values (null, 'Lat machine presa neutra', 'compound', 'cable', 'vertical_pull')
  on conflict do nothing returning id
)
insert into public.exercise_muscles (exercise_id, muscle_group, volume)
select e.id, m.g, m.v from e, (values ('lats', 1), ('biceps', 0.5), ('traps', 0.5)) as m(g, v);

with e as (
  insert into public.exercises (coach_id, name, movement_type, equipment, pattern)
  values (null, 'Lat machine monolaterale', 'compound', 'cable', 'vertical_pull')
  on conflict do nothing returning id
)
insert into public.exercise_muscles (exercise_id, muscle_group, volume)
select e.id, m.g, m.v from e, (values ('lats', 1), ('biceps', 0.5)) as m(g, v);

with e as (
  insert into public.exercises (coach_id, name, movement_type, equipment, pattern)
  values (null, 'Pulldown a braccia tese al cavo', 'isolation', 'cable', null)
  on conflict do nothing returning id
)
insert into public.exercise_muscles (exercise_id, muscle_group, volume)
select e.id, m.g, m.v from e, (values ('lats', 1)) as m(g, v);

with e as (
  insert into public.exercises (coach_id, name, movement_type, equipment, pattern)
  values (null, 'Rematore con bilanciere', 'compound', 'barbell', 'horizontal_pull')
  on conflict do nothing returning id
)
insert into public.exercise_muscles (exercise_id, muscle_group, volume)
select e.id, m.g, m.v from e, (values ('lats', 1), ('traps', 0.5), ('biceps', 0.5)) as m(g, v);

with e as (
  insert into public.exercises (coach_id, name, movement_type, equipment, pattern)
  values (null, 'Rematore con manubrio su panca', 'compound', 'dumbbell_kettlebell', 'horizontal_pull')
  on conflict do nothing returning id
)
insert into public.exercise_muscles (exercise_id, muscle_group, volume)
select e.id, m.g, m.v from e, (values ('lats', 1), ('traps', 0.5), ('biceps', 0.5)) as m(g, v);

with e as (
  insert into public.exercises (coach_id, name, movement_type, equipment, pattern)
  values (null, 'Rematore con petto supportato', 'compound', 'machine', 'horizontal_pull')
  on conflict do nothing returning id
)
insert into public.exercise_muscles (exercise_id, muscle_group, volume)
select e.id, m.g, m.v from e, (values ('lats', 1), ('traps', 0.5), ('biceps', 0.5)) as m(g, v);

with e as (
  insert into public.exercises (coach_id, name, movement_type, equipment, pattern)
  values (null, 'Pulley basso presa stretta', 'compound', 'cable', 'horizontal_pull')
  on conflict do nothing returning id
)
insert into public.exercise_muscles (exercise_id, muscle_group, volume)
select e.id, m.g, m.v from e, (values ('lats', 1), ('traps', 0.5), ('biceps', 0.5)) as m(g, v);

with e as (
  insert into public.exercises (coach_id, name, movement_type, equipment, pattern)
  values (null, 'T-bar row', 'compound', 'barbell', 'horizontal_pull')
  on conflict do nothing returning id
)
insert into public.exercise_muscles (exercise_id, muscle_group, volume)
select e.id, m.g, m.v from e, (values ('lats', 1), ('traps', 0.5), ('biceps', 0.5)) as m(g, v);

with e as (
  insert into public.exercises (coach_id, name, movement_type, equipment, pattern)
  values (null, 'Low row alla macchina', 'compound', 'machine', 'horizontal_pull')
  on conflict do nothing returning id
)
insert into public.exercise_muscles (exercise_id, muscle_group, volume)
select e.id, m.g, m.v from e, (values ('lats', 1), ('traps', 0.5), ('biceps', 0.5)) as m(g, v);

with e as (
  insert into public.exercises (coach_id, name, movement_type, equipment, pattern)
  values (null, 'Scrollate con manubri', 'isolation', 'dumbbell_kettlebell', null)
  on conflict do nothing returning id
)
insert into public.exercise_muscles (exercise_id, muscle_group, volume)
select e.id, m.g, m.v from e, (values ('traps', 1)) as m(g, v);

with e as (
  insert into public.exercises (coach_id, name, movement_type, equipment, pattern)
  values (null, 'Curl con bilanciere', 'isolation', 'barbell', null)
  on conflict do nothing returning id
)
insert into public.exercise_muscles (exercise_id, muscle_group, volume)
select e.id, m.g, m.v from e, (values ('biceps', 1), ('forearms', 0.5)) as m(g, v);

with e as (
  insert into public.exercises (coach_id, name, movement_type, equipment, pattern)
  values (null, 'Curl con bilanciere EZ', 'isolation', 'barbell', null)
  on conflict do nothing returning id
)
insert into public.exercise_muscles (exercise_id, muscle_group, volume)
select e.id, m.g, m.v from e, (values ('biceps', 1), ('forearms', 0.5)) as m(g, v);

with e as (
  insert into public.exercises (coach_id, name, movement_type, equipment, pattern)
  values (null, 'Curl con manubri alternato', 'isolation', 'dumbbell_kettlebell', null)
  on conflict do nothing returning id
)
insert into public.exercise_muscles (exercise_id, muscle_group, volume)
select e.id, m.g, m.v from e, (values ('biceps', 1), ('forearms', 0.5)) as m(g, v);

with e as (
  insert into public.exercises (coach_id, name, movement_type, equipment, pattern)
  values (null, 'Curl su panca inclinata', 'isolation', 'dumbbell_kettlebell', null)
  on conflict do nothing returning id
)
insert into public.exercise_muscles (exercise_id, muscle_group, volume)
select e.id, m.g, m.v from e, (values ('biceps', 1)) as m(g, v);

with e as (
  insert into public.exercises (coach_id, name, movement_type, equipment, pattern)
  values (null, 'Curl alla panca Scott', 'isolation', 'machine', null)
  on conflict do nothing returning id
)
insert into public.exercise_muscles (exercise_id, muscle_group, volume)
select e.id, m.g, m.v from e, (values ('biceps', 1)) as m(g, v);

with e as (
  insert into public.exercises (coach_id, name, movement_type, equipment, pattern)
  values (null, 'Curl ai cavi', 'isolation', 'cable', null)
  on conflict do nothing returning id
)
insert into public.exercise_muscles (exercise_id, muscle_group, volume)
select e.id, m.g, m.v from e, (values ('biceps', 1)) as m(g, v);

with e as (
  insert into public.exercises (coach_id, name, movement_type, equipment, pattern)
  values (null, 'Curl a martello', 'isolation', 'dumbbell_kettlebell', null)
  on conflict do nothing returning id
)
insert into public.exercise_muscles (exercise_id, muscle_group, volume)
select e.id, m.g, m.v from e, (values ('biceps', 1), ('forearms', 0.5)) as m(g, v);

with e as (
  insert into public.exercises (coach_id, name, movement_type, equipment, pattern)
  values (null, 'French press con bilanciere EZ', 'isolation', 'barbell', null)
  on conflict do nothing returning id
)
insert into public.exercise_muscles (exercise_id, muscle_group, volume)
select e.id, m.g, m.v from e, (values ('triceps', 1)) as m(g, v);

with e as (
  insert into public.exercises (coach_id, name, movement_type, equipment, pattern)
  values (null, 'French press con manubri', 'isolation', 'dumbbell_kettlebell', null)
  on conflict do nothing returning id
)
insert into public.exercise_muscles (exercise_id, muscle_group, volume)
select e.id, m.g, m.v from e, (values ('triceps', 1)) as m(g, v);

with e as (
  insert into public.exercises (coach_id, name, movement_type, equipment, pattern)
  values (null, 'Push down al cavo con corda', 'isolation', 'cable', null)
  on conflict do nothing returning id
)
insert into public.exercise_muscles (exercise_id, muscle_group, volume)
select e.id, m.g, m.v from e, (values ('triceps', 1)) as m(g, v);

with e as (
  insert into public.exercises (coach_id, name, movement_type, equipment, pattern)
  values (null, 'Push down al cavo con barra', 'isolation', 'cable', null)
  on conflict do nothing returning id
)
insert into public.exercise_muscles (exercise_id, muscle_group, volume)
select e.id, m.g, m.v from e, (values ('triceps', 1)) as m(g, v);

with e as (
  insert into public.exercises (coach_id, name, movement_type, equipment, pattern)
  values (null, 'Estensioni sopra la testa al cavo', 'isolation', 'cable', null)
  on conflict do nothing returning id
)
insert into public.exercise_muscles (exercise_id, muscle_group, volume)
select e.id, m.g, m.v from e, (values ('triceps', 1)) as m(g, v);

with e as (
  insert into public.exercises (coach_id, name, movement_type, equipment, pattern)
  values (null, 'Panca piana presa stretta', 'compound', 'barbell', 'horizontal_push')
  on conflict do nothing returning id
)
insert into public.exercise_muscles (exercise_id, muscle_group, volume)
select e.id, m.g, m.v from e, (values ('triceps', 1), ('chest', 0.5), ('shoulders', 0.5)) as m(g, v);

with e as (
  insert into public.exercises (coach_id, name, movement_type, equipment, pattern)
  values (null, 'Wrist curl con bilanciere', 'isolation', 'barbell', null)
  on conflict do nothing returning id
)
insert into public.exercise_muscles (exercise_id, muscle_group, volume)
select e.id, m.g, m.v from e, (values ('forearms', 1)) as m(g, v);

with e as (
  insert into public.exercises (coach_id, name, movement_type, equipment, pattern)
  values (null, 'Crunch al cavo', 'core', 'cable', null)
  on conflict do nothing returning id
)
insert into public.exercise_muscles (exercise_id, muscle_group, volume)
select e.id, m.g, m.v from e, (values ('abs', 1)) as m(g, v);

with e as (
  insert into public.exercises (coach_id, name, movement_type, equipment, pattern)
  values (null, 'Crunch a terra', 'core', 'bodyweight', null)
  on conflict do nothing returning id
)
insert into public.exercise_muscles (exercise_id, muscle_group, volume)
select e.id, m.g, m.v from e, (values ('abs', 1)) as m(g, v);

with e as (
  insert into public.exercises (coach_id, name, movement_type, equipment, pattern)
  values (null, 'Plank', 'core', 'bodyweight', 'anti_rotation')
  on conflict do nothing returning id
)
insert into public.exercise_muscles (exercise_id, muscle_group, volume)
select e.id, m.g, m.v from e, (values ('abs', 1)) as m(g, v);

with e as (
  insert into public.exercises (coach_id, name, movement_type, equipment, pattern)
  values (null, 'Plank laterale', 'core', 'bodyweight', 'anti_rotation')
  on conflict do nothing returning id
)
insert into public.exercise_muscles (exercise_id, muscle_group, volume)
select e.id, m.g, m.v from e, (values ('abs', 1)) as m(g, v);

with e as (
  insert into public.exercises (coach_id, name, movement_type, equipment, pattern)
  values (null, 'Pallof press al cavo', 'core', 'cable', 'anti_rotation')
  on conflict do nothing returning id
)
insert into public.exercise_muscles (exercise_id, muscle_group, volume)
select e.id, m.g, m.v from e, (values ('abs', 1)) as m(g, v);

with e as (
  insert into public.exercises (coach_id, name, movement_type, equipment, pattern)
  values (null, 'Leg raise alla sbarra', 'core', 'bodyweight', null)
  on conflict do nothing returning id
)
insert into public.exercise_muscles (exercise_id, muscle_group, volume)
select e.id, m.g, m.v from e, (values ('abs', 1)) as m(g, v);

with e as (
  insert into public.exercises (coach_id, name, movement_type, equipment, pattern)
  values (null, 'Ab wheel', 'core', 'other', 'anti_rotation')
  on conflict do nothing returning id
)
insert into public.exercise_muscles (exercise_id, muscle_group, volume)
select e.id, m.g, m.v from e, (values ('abs', 1)) as m(g, v);

with e as (
  insert into public.exercises (coach_id, name, movement_type, equipment, pattern)
  values (null, 'Dead bug', 'core', 'bodyweight', 'anti_rotation')
  on conflict do nothing returning id
)
insert into public.exercise_muscles (exercise_id, muscle_group, volume)
select e.id, m.g, m.v from e, (values ('abs', 1)) as m(g, v);

with e as (
  insert into public.exercises (coach_id, name, movement_type, equipment, pattern)
  values (null, 'Farmer walk con manubri', 'compound', 'dumbbell_kettlebell', 'carry')
  on conflict do nothing returning id
)
insert into public.exercise_muscles (exercise_id, muscle_group, volume)
select e.id, m.g, m.v from e, (values ('total_body', 1), ('forearms', 0.5), ('traps', 0.5)) as m(g, v);

with e as (
  insert into public.exercises (coach_id, name, movement_type, equipment, pattern)
  values (null, 'Kettlebell swing', 'compound', 'dumbbell_kettlebell', 'hinge')
  on conflict do nothing returning id
)
insert into public.exercise_muscles (exercise_id, muscle_group, volume)
select e.id, m.g, m.v from e, (values ('total_body', 1), ('glutes', 0.5), ('hamstrings', 0.5)) as m(g, v);

with e as (
  insert into public.exercises (coach_id, name, movement_type, equipment, pattern)
  values (null, 'Woodchopper al cavo', 'core', 'cable', 'rotation')
  on conflict do nothing returning id
)
insert into public.exercise_muscles (exercise_id, muscle_group, volume)
select e.id, m.g, m.v from e, (values ('abs', 1)) as m(g, v);

with e as (
  insert into public.exercises (coach_id, name, movement_type, equipment, pattern)
  values (null, 'Mobilità articolare generale', 'mobility', 'bodyweight', null)
  on conflict do nothing returning id
)
insert into public.exercise_muscles (exercise_id, muscle_group, volume)
select e.id, m.g, m.v from e, (values ('mobility', 1)) as m(g, v);

with e as (
  insert into public.exercises (coach_id, name, movement_type, equipment, pattern)
  values (null, 'Attivazione del trasverso', 'mobility', 'bodyweight', null)
  on conflict do nothing returning id
)
insert into public.exercise_muscles (exercise_id, muscle_group, volume)
select e.id, m.g, m.v from e, (values ('mobility', 1), ('abs', 0.5)) as m(g, v);

with e as (
  insert into public.exercises (coach_id, name, movement_type, equipment, pattern)
  values (null, 'Cat-camel', 'mobility', 'bodyweight', null)
  on conflict do nothing returning id
)
insert into public.exercise_muscles (exercise_id, muscle_group, volume)
select e.id, m.g, m.v from e, (values ('mobility', 1)) as m(g, v);

with e as (
  insert into public.exercises (coach_id, name, movement_type, equipment, pattern)
  values (null, 'Mobilità dell''anca 90/90', 'mobility', 'bodyweight', null)
  on conflict do nothing returning id
)
insert into public.exercise_muscles (exercise_id, muscle_group, volume)
select e.id, m.g, m.v from e, (values ('mobility', 1)) as m(g, v);

with e as (
  insert into public.exercises (coach_id, name, movement_type, equipment, pattern)
  values (null, 'Rotazioni toraciche in quadrupedia', 'mobility', 'bodyweight', 'rotation')
  on conflict do nothing returning id
)
insert into public.exercise_muscles (exercise_id, muscle_group, volume)
select e.id, m.g, m.v from e, (values ('mobility', 1)) as m(g, v);

with e as (
  insert into public.exercises (coach_id, name, movement_type, equipment, pattern)
  values (null, 'Tapis roulant in pendenza', 'cardio', 'machine', null)
  on conflict do nothing returning id
)
insert into public.exercise_muscles (exercise_id, muscle_group, volume)
select e.id, m.g, m.v from e, (values ('cardio', 1)) as m(g, v);

with e as (
  insert into public.exercises (coach_id, name, movement_type, equipment, pattern)
  values (null, 'Cyclette', 'cardio', 'machine', null)
  on conflict do nothing returning id
)
insert into public.exercise_muscles (exercise_id, muscle_group, volume)
select e.id, m.g, m.v from e, (values ('cardio', 1)) as m(g, v);

with e as (
  insert into public.exercises (coach_id, name, movement_type, equipment, pattern)
  values (null, 'Ellittica', 'cardio', 'machine', null)
  on conflict do nothing returning id
)
insert into public.exercise_muscles (exercise_id, muscle_group, volume)
select e.id, m.g, m.v from e, (values ('cardio', 1)) as m(g, v);

with e as (
  insert into public.exercises (coach_id, name, movement_type, equipment, pattern)
  values (null, 'Vogatore', 'cardio', 'machine', null)
  on conflict do nothing returning id
)
insert into public.exercise_muscles (exercise_id, muscle_group, volume)
select e.id, m.g, m.v from e, (values ('conditioning', 1), ('lats', 0.5)) as m(g, v);

with e as (
  insert into public.exercises (coach_id, name, movement_type, equipment, pattern)
  values (null, 'Corsa all''aperto', 'cardio', 'other', null)
  on conflict do nothing returning id
)
insert into public.exercise_muscles (exercise_id, muscle_group, volume)
select e.id, m.g, m.v from e, (values ('cardio', 1)) as m(g, v);

with e as (
  insert into public.exercises (coach_id, name, movement_type, equipment, pattern)
  values (null, 'Camminata veloce', 'cardio', 'other', null)
  on conflict do nothing returning id
)
insert into public.exercise_muscles (exercise_id, muscle_group, volume)
select e.id, m.g, m.v from e, (values ('cardio', 1)) as m(g, v);

