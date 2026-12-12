import { NextRequest, NextResponse } from "next/server";
import { tentaLogin } from "@/lib/auth";
import { creaCookieSessione } from "@/lib/sessione";

export async function POST(richiesta: NextRequest) {
  const corpo = await richiesta.json().catch(() => null);
  const nome = typeof corpo?.nome === "string" ? corpo.nome : "";
  const password = typeof corpo?.password === "string" ? corpo.password : "";

  if (!nome || !password) {
    return NextResponse.json({ errore: "Inserisci nome utente e password." }, { status: 400 });
  }

  const risultato = await tentaLogin(nome, password);
  if (!risultato.ok) {
    return NextResponse.json({ errore: risultato.motivo ?? "Accesso negato." }, { status: 401 });
  }

  const cookie = await creaCookieSessione(nome);
  const risposta = NextResponse.json({ ok: true });
  risposta.cookies.set(cookie.nome, cookie.valore, {
    httpOnly: true,
    secure: true,
    sameSite: "lax",
    path: "/",
    maxAge: 30 * 24 * 60 * 60,
  });
  return risposta;
}
