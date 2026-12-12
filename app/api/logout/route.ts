import { NextResponse } from "next/server";
import { NOME_COOKIE } from "@/lib/sessione";

export async function POST() {
  const risposta = NextResponse.json({ ok: true });
  risposta.cookies.set(NOME_COOKIE, "", { path: "/", maxAge: 0 });
  return risposta;
}
