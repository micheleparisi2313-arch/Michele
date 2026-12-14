import type { Attrezzatura, GruppoMuscolare, Pattern, Sesso, StatoAzione, TipoMovimento } from "./domain/catalogo";

export type Coach = {
  id: string;
  display_name: string;
  business_name: string;
  transfer_code: string;
  client_limit: number;
  hide_base_exercises: boolean;
};

export type Cliente = {
  id: string;
  coach_id: string;
  user_id: string | null;
  first_name: string;
  last_name: string;
  email: string;
  birth_date: string;
  sex: Sesso;
  language: string;
  phone: string | null;
  city: string | null;
  address: string | null;
  tax_code: string | null;
  height_cm: number | null;
  chat_enabled: boolean;
  skip_signup_automations: boolean;
  active: boolean;
  notes: string;
  clinical: Record<string, string>;
  created_at: string;
};

export type Tipologia = { id: string; name: string; color: string };
export type TipoAzione = { id: string; name: string; color: string };

export type Azione = {
  id: string;
  client_id: string;
  action_type_id: string | null;
  title: string;
  status: StatoAzione;
  due_date: string | null;
  amount: number | null;
  created_at: string;
};

export type Invito = { id: string; token: string; expires_at: string; accepted_at: string | null; created_at: string };

export type Esercizio = {
  id: string;
  coach_id: string | null;
  name: string;
  description: string;
  movement_type: TipoMovimento;
  equipment: Attrezzatura;
  pattern: Pattern | null;
  exercise_muscles: { muscle_group: GruppoMuscolare; volume: number }[];
  exercise_assets?: { id: string; kind: "link" | "file"; title: string; url: string | null; storage_path: string | null }[];
};
