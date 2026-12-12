import { query } from "./db";
import { chiaveDoppione } from "./dedupe";
import type { Annuncio } from "./types";

export type AnnuncioGrezzo = {
  fonte: Annuncio["fonte"];
  id_esterno?: string | null;
  link?: string | null;
  titolo?: string | null;
  descrizione?: string | null;
  affitto_netto?: number | null;
  spese?: number | null;
  totale?: number | null;
  locali?: number | null;
  mq?: number | null;
  via?: string | null;
  npa?: string | null;
  comune?: string | null;
  distretto?: string | null;
  disponibile_dal?: string | null;
  subentro?: "si" | "no" | "non_indicato" | null;
  tipo?: "appartamento" | "casa" | null;
  foto?: string[];
};

/** Inserisce o aggiorna un annuncio, applicando la deduplicazione per indirizzo/locali/m²/prezzo. */
export async function upsertAnnuncio(a: AnnuncioGrezzo): Promise<number> {
  const chiave = chiaveDoppione({
    via: a.via ?? null,
    comune: a.comune ?? null,
    locali: a.locali ?? null,
    mq: a.mq ?? null,
    totale: a.totale ?? null,
  });

  const esistenti = await query<{ id: number }>(
    `SELECT id FROM annunci WHERE chiave_doppione = $1 ORDER BY id ASC LIMIT 1`,
    [chiave]
  );

  if (esistenti.length > 0 && esistenti[0]) {
    const id = esistenti[0].id;
    await query(
      `UPDATE annunci SET ultima_volta_visto = now(), attivo = true,
        titolo = COALESCE($2, titolo), descrizione = COALESCE($3, descrizione),
        affitto_netto = COALESCE($4, affitto_netto), spese = COALESCE($5, spese),
        totale = COALESCE($6, totale), foto = CASE WHEN $7::jsonb IS NOT NULL AND jsonb_array_length($7::jsonb) > 0 THEN $7::jsonb ELSE foto END
       WHERE id = $1`,
      [id, a.titolo ?? null, a.descrizione ?? null, a.affitto_netto ?? null, a.spese ?? null, a.totale ?? null, JSON.stringify(a.foto ?? [])]
    );
    if (a.link) {
      await query(`INSERT INTO annunci_link (annuncio_id, link) VALUES ($1, $2) ON CONFLICT DO NOTHING`, [id, a.link]);
    }
    return id;
  }

  const inseriti = await query<{ id: number }>(
    `INSERT INTO annunci (fonte, id_esterno, link, titolo, descrizione, affitto_netto, spese, totale, locali, mq, via, npa, comune, distretto, disponibile_dal, subentro, tipo, foto, chiave_doppione)
     VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11,$12,$13,$14,$15,$16,$17,$18,$19)
     ON CONFLICT (fonte, id_esterno) WHERE id_esterno IS NOT NULL
     DO UPDATE SET ultima_volta_visto = now(), attivo = true
     RETURNING id`,
    [
      a.fonte,
      a.id_esterno ?? null,
      a.link ?? null,
      a.titolo ?? null,
      a.descrizione ?? null,
      a.affitto_netto ?? null,
      a.spese ?? null,
      a.totale ?? null,
      a.locali ?? null,
      a.mq ?? null,
      a.via ?? null,
      a.npa ?? null,
      a.comune ?? null,
      a.distretto ?? null,
      a.disponibile_dal ?? null,
      a.subentro ?? "non_indicato",
      a.tipo ?? null,
      JSON.stringify(a.foto ?? []),
      chiave,
    ]
  );
  const id = inseriti[0]!.id;
  if (a.link) {
    await query(`INSERT INTO annunci_link (annuncio_id, link) VALUES ($1, $2) ON CONFLICT DO NOTHING`, [id, a.link]);
  }
  return id;
}

export async function segnaStatoFonte(fonte: string, esito: "ok" | "errore", errore?: string, puntoRipresa?: string) {
  await query(
    `UPDATE stato_fonti SET ultimo_aggiornamento = now(), ultimo_esito = $2, ultimo_errore = $3, punto_ripresa = $4 WHERE fonte = $1`,
    [fonte, esito, errore ?? null, puntoRipresa ?? null]
  );
}

/** Segna come "non più disponibile" gli annunci di una fonte non più visti in questa scansione. */
export async function disattivaNonVisti(fonte: string, sogliaMinuti = 120) {
  await query(
    `UPDATE annunci SET attivo = false WHERE fonte = $1 AND attivo = true AND ultima_volta_visto < now() - ($2 || ' minutes')::interval`,
    [fonte, sogliaMinuti]
  );
}
