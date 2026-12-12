import { NextRequest, NextResponse } from "next/server";
import { query } from "@/lib/db";

export async function GET() {
  const righe = await query(`SELECT * FROM cartelle ORDER BY nome ASC`);
  return NextResponse.json({ cartelle: righe });
}

export async function POST(richiesta: NextRequest) {
  const corpo = await richiesta.json().catch(() => null);
  const nome = typeof corpo?.nome === "string" ? corpo.nome.trim() : "";
  if (!nome) return NextResponse.json({ errore: "Nome richiesto" }, { status: 400 });
  const righe = await query<{ id: number }>(
    `INSERT INTO cartelle (nome) VALUES ($1) ON CONFLICT (nome) DO UPDATE SET nome = EXCLUDED.nome RETURNING id`,
    [nome]
  );
  return NextResponse.json({ id: righe[0]?.id });
}
