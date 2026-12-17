import { NextRequest, NextResponse } from "next/server";
import { query } from "@/lib/db";

export async function GET(richiesta: NextRequest) {
  const p = richiesta.nextUrl.searchParams;
  const condizioni: string[] = [];
  const valori: unknown[] = [];

  function aggiungi(sqlConPlaceholder: string, valore: unknown) {
    valori.push(valore);
    condizioni.push(sqlConPlaceholder.replace("?", `$${valori.length}`));
  }

  if (p.get("soloAttivi") !== "no") condizioni.push("attivo = true");

  const comuni = p.getAll("comune");
  if (comuni.length > 0) aggiungi(`comune = ANY(?)`, comuni);

  const distretti = p.getAll("distretto");
  if (distretti.length > 0) aggiungi(`distretto = ANY(?)`, distretti);

  const testo = p.get("q");
  if (testo) aggiungi(`(comune ILIKE ? OR distretto ILIKE ? OR via ILIKE ?)`, `%${testo}%`);
  // nota: il placeholder sopra viene riusato 3 volte per lo stesso valore, ok con pg ($N ripetuto)

  const prezzoMin = p.get("prezzoMin");
  if (prezzoMin) aggiungi(`totale >= ?`, Number(prezzoMin));

  const prezzoMax = p.get("prezzoMax");
  if (prezzoMax) aggiungi(`totale <= ?`, Number(prezzoMax));

  const localiMin = p.get("localiMin");
  if (localiMin) aggiungi(`locali >= ?`, Number(localiMin));

  const mqMin = p.get("mqMin");
  if (mqMin) aggiungi(`mq >= ?`, Number(mqMin));

  const disponibileDa = p.get("disponibileDa");
  if (disponibileDa) aggiungi(`disponibile_dal >= ?`, disponibileDa);

  const subentro = p.get("subentro");
  if (subentro) aggiungi(`subentro = ?`, subentro);

  const fonte = p.get("fonte");
  if (fonte) aggiungi(`fonte = ?`, fonte);

  if (p.get("soloNuovi") === "si") condizioni.push(`prima_volta_visto >= now() - interval '2 days'`);

  const ordinamentiValidi: Record<string, string> = {
    migliori: "(rango_recenti + rango_prezzo) ASC, prima_volta_visto DESC",
    data: "prima_volta_visto DESC",
    prezzo: "totale ASC",
    mq: "mq DESC",
    mq_asc: "mq ASC NULLS LAST",
    locali_asc: "locali ASC NULLS LAST",
  };
  const ordina = ordinamentiValidi[p.get("ordina") ?? "migliori"] ?? ordinamentiValidi.migliori;

  const dove = condizioni.length > 0 ? condizioni.join(" AND ") : "1=1";
  // "Migliori recenti": combina la posizione in classifica per recenza con quella
  // per miglior rapporto prezzo/m² (quando disponibile), calcolate solo sugli
  // annunci che passano i filtri.
  const sql = `
    WITH filtrati AS (
      SELECT *,
        RANK() OVER (ORDER BY prima_volta_visto DESC) AS rango_recenti,
        RANK() OVER (ORDER BY (CASE WHEN mq > 0 THEN totale / mq END) ASC NULLS LAST) AS rango_prezzo
      FROM annunci
      WHERE ${dove}
    )
    SELECT * FROM filtrati
    ORDER BY ${ordina}
    LIMIT 200
  `;
  const righe = await query(sql, valori);
  return NextResponse.json({ annunci: righe });
}
