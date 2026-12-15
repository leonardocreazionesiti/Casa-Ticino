import { NextRequest, NextResponse } from "next/server";
import { NOME_COOKIE, verificaCookieSessione, nomiUtentiValidi } from "./lib/sessione";

const PERCORSI_PUBBLICI = ["/login", "/api/login"];
const PREFISSI_CRON = ["/api/cron"];

// Accesso libero temporaneo, richiesto esplicitamente dall'utente in attesa
// che imposti nome utente e password con scripts/imposta-segreti.mjs.
// Da rimettere a false appena fatto (vedi DECISIONI.md).
const LOGIN_DISATTIVATO = true;

export async function middleware(richiesta: NextRequest) {
  const percorso = richiesta.nextUrl.pathname;

  if (LOGIN_DISATTIVATO || PREFISSI_CRON.some((p) => percorso.startsWith(p))) {
    return NextResponse.next();
  }

  if (PERCORSI_PUBBLICI.some((p) => percorso === p)) {
    return NextResponse.next();
  }

  const cookie = richiesta.cookies.get(NOME_COOKIE)?.value;
  const utente = await verificaCookieSessione(cookie, nomiUtentiValidi());

  if (!utente) {
    if (percorso.startsWith("/api/")) {
      return NextResponse.json({ errore: "Non autenticato" }, { status: 401 });
    }
    const url = richiesta.nextUrl.clone();
    url.pathname = "/login";
    url.searchParams.set("da", percorso);
    return NextResponse.redirect(url);
  }

  const risposta = NextResponse.next();
  risposta.headers.set("X-Robots-Tag", "noindex, nofollow");
  return risposta;
}

export const config = {
  matcher: ["/((?!_next/static|_next/image|favicon.ico).*)"],
};
