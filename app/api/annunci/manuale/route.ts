import { NextRequest, NextResponse } from "next/server";
import { upsertAnnuncio } from "@/lib/ingest";

export async function POST(richiesta: NextRequest) {
  const corpo = await richiesta.json().catch(() => null);
  if (!corpo) return NextResponse.json({ errore: "Dati non validi" }, { status: 400 });

  const id = await upsertAnnuncio({
    fonte: "manuale",
    titolo: corpo.titolo ?? null,
    descrizione: corpo.descrizione ?? null,
    link: corpo.link ?? null,
    affitto_netto: corpo.affitto_netto ? Number(corpo.affitto_netto) : null,
    spese: corpo.spese ? Number(corpo.spese) : null,
    totale: corpo.totale ? Number(corpo.totale) : null,
    locali: corpo.locali ? Number(corpo.locali) : null,
    mq: corpo.mq ? Number(corpo.mq) : null,
    via: corpo.via ?? null,
    npa: corpo.npa ?? null,
    comune: corpo.comune ?? null,
    distretto: corpo.distretto ?? null,
    disponibile_dal: corpo.disponibile_dal ?? null,
    subentro: corpo.subentro ?? "non_indicato",
    tipo: corpo.tipo ?? "appartamento",
    foto: Array.isArray(corpo.foto) ? corpo.foto.filter((f: unknown) => typeof f === "string") : [],
  });

  return NextResponse.json({ ok: true, id });
}
