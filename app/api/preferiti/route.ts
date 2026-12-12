import { NextRequest, NextResponse } from "next/server";
import { query } from "@/lib/db";
import { NOME_COOKIE, verificaCookieSessione, nomiUtentiValidi } from "@/lib/sessione";

function utenteCorrente(richiesta: NextRequest) {
  return verificaCookieSessione(richiesta.cookies.get(NOME_COOKIE)?.value, nomiUtentiValidi());
}

export async function GET() {
  const righe = await query(
    `SELECT p.*, a.titolo, a.comune, a.via, a.totale, a.locali, a.mq, a.foto, a.attivo, c.nome AS cartella_nome
     FROM preferiti p JOIN annunci a ON a.id = p.annuncio_id
     LEFT JOIN cartelle c ON c.id = p.cartella_id
     ORDER BY p.salvato_il DESC`
  );
  return NextResponse.json({ preferiti: righe });
}

export async function POST(richiesta: NextRequest) {
  const utente = await utenteCorrente(richiesta);
  if (!utente) return NextResponse.json({ errore: "Non autenticato" }, { status: 401 });
  const corpo = await richiesta.json().catch(() => null);
  const annuncioId = Number(corpo?.annuncioId);
  const cartellaId = corpo?.cartellaId ? Number(corpo.cartellaId) : null;
  const nota = typeof corpo?.nota === "string" ? corpo.nota : null;
  if (!annuncioId) return NextResponse.json({ errore: "annuncioId richiesto" }, { status: 400 });

  await query(
    `INSERT INTO preferiti (annuncio_id, cartella_id, utente, nota) VALUES ($1,$2,$3,$4)
     ON CONFLICT (annuncio_id, utente) DO UPDATE SET cartella_id = $2, nota = COALESCE($4, preferiti.nota)`,
    [annuncioId, cartellaId, utente.nome, nota]
  );
  return NextResponse.json({ ok: true });
}

export async function DELETE(richiesta: NextRequest) {
  const utente = await utenteCorrente(richiesta);
  if (!utente) return NextResponse.json({ errore: "Non autenticato" }, { status: 401 });
  const annuncioId = Number(richiesta.nextUrl.searchParams.get("annuncioId"));
  if (!annuncioId) return NextResponse.json({ errore: "annuncioId richiesto" }, { status: 400 });
  await query(`DELETE FROM preferiti WHERE annuncio_id = $1 AND utente = $2`, [annuncioId, utente.nome]);
  return NextResponse.json({ ok: true });
}
