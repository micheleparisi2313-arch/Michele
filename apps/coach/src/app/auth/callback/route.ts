import { NextResponse, type NextRequest } from "next/server";
import { supabaseServer } from "@/lib/supabase/server";
import { percorsoSicuro } from "@/lib/redirect-sicuro";

// Arrivo dai link nelle email (conferma account, recupero password).
export async function GET(request: NextRequest) {
  const url = request.nextUrl;
  const code = url.searchParams.get("code");
  if (code) {
    const supabase = await supabaseServer();
    const { error } = await supabase.auth.exchangeCodeForSession(code);
    if (error) return NextResponse.redirect(new URL("/accedi?errore=link", url));
  }
  const da = percorsoSicuro(url.searchParams.get("da"), "");
  // Il coach resta in /coach; un cliente viene rimandato alla sua app dal pannello stesso.
  return NextResponse.redirect(new URL(da || "/coach", url));
}
