import { NextResponse } from "next/server";
import { query } from "@/lib/db";

export async function GET() {
  const righe = await query(`SELECT fonte, ultimo_aggiornamento, ultimo_esito, ultimo_errore FROM stato_fonti`);
  return NextResponse.json({ stato: righe });
}
