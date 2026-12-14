import { createServerClient } from "@supabase/ssr";
import { NextResponse, type NextRequest } from "next/server";
import { supabaseEnv, supabaseConfigurato } from "./env";

const PUBBLICHE = ["/accedi", "/registrati", "/invito", "/auth", "/password"];

// Rinnova la sessione a ogni richiesta e manda al login chi non è autenticato.
// È solo un controllo ottimistico: i permessi veri li applicano le pagine e il database (RLS).
export async function aggiornaSessione(request: NextRequest) {
  let response = NextResponse.next({ request });
  if (!supabaseConfigurato()) return response;
  const { url, key } = supabaseEnv();
  const supabase = createServerClient(url, key, {
    cookies: {
      getAll: () => request.cookies.getAll(),
      setAll: (lista) => {
        for (const { name, value } of lista) request.cookies.set(name, value);
        response = NextResponse.next({ request });
        for (const { name, value, options } of lista) response.cookies.set(name, value, options);
      },
    },
  });
  const { data } = await supabase.auth.getClaims();
  const path = request.nextUrl.pathname;
  const pubblica = path === "/" || PUBBLICHE.some((p) => path === p || path.startsWith(`${p}/`));
  if (!data?.claims && !pubblica) {
    const dest = request.nextUrl.clone();
    dest.pathname = "/accedi";
    dest.search = "";
    dest.searchParams.set("da", path);
    return NextResponse.redirect(dest);
  }
  return response;
}
