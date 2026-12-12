import { upsertAnnuncio, segnaStatoFonte, disattivaNonVisti } from "./ingest";
import { COMUNI } from "./comuni";
import { query } from "./db";

const BASE_URL = "https://flatfox.ch/api/v1/public-listing/";
// Limite prudente per restare dentro i tempi delle funzioni serverless Hobby.
const PAGINE_PER_CHIAMATA = 3;
const RISULTATI_PER_PAGINA = 50;

function trovaComune(testoLocalita: string | null | undefined): { npa: string | null; comune: string | null; distretto: string | null } {
  if (!testoLocalita) return { npa: null, comune: null, distretto: null };
  const match = COMUNI.find((c) => testoLocalita.toLowerCase().includes(c.nome.toLowerCase()));
  if (match) return { npa: match.npa, comune: match.nome, distretto: match.distretto };
  const npaMatch = testoLocalita.match(/\b(6[0-9]{3})\b/);
  if (npaMatch) {
    const c = COMUNI.find((c) => c.npa === npaMatch[1]);
    if (c) return { npa: c.npa, comune: c.nome, distretto: c.distretto };
  }
  return { npa: null, comune: null, distretto: null };
}

type RisultatoFlatfox = {
  id: number | string;
  url?: string;
  title?: string;
  description?: string;
  object_type?: string;
  net_rent?: number;
  extra_costs?: number;
  gross_rent?: number;
  number_of_rooms?: number;
  surface_living?: number;
  street?: string;
  zip_code?: string;
  city?: string;
  available_from?: string;
  images?: { image?: string }[];
};

/**
 * Importa gli annunci Flatfox per il Ticino, riprendendo da dove si era interrotto
 * (salvato in stato_fonti.punto_ripresa) per rimanere nei limiti di tempo della funzione.
 */
export async function importaFlatfox(): Promise<{ importati: number; pagineRestanti: boolean }> {
  const stato = await query<{ punto_ripresa: string | null }>(`SELECT punto_ripresa FROM stato_fonti WHERE fonte = 'flatfox'`);
  let offset = Number(stato[0]?.punto_ripresa ?? 0) || 0;
  let importati = 0;
  let pagineRestanti = true;

  try {
    for (let i = 0; i < PAGINE_PER_CHIAMATA; i++) {
      const url = new URL(BASE_URL);
      url.searchParams.set("region", "ticino");
      url.searchParams.set("object_category", "APARTMENT_HOUSE");
      url.searchParams.set("offer_type", "RENT");
      url.searchParams.set("limit", String(RISULTATI_PER_PAGINA));
      url.searchParams.set("offset", String(offset));

      const risposta = await fetch(url.toString(), {
        headers: { Accept: "application/json", "User-Agent": "casa-ticino-app/1.0" },
      });
      if (!risposta.ok) throw new Error(`Flatfox HTTP ${risposta.status}`);
      const dati = (await risposta.json()) as { results?: RisultatoFlatfox[]; next?: string | null };
      const risultati = dati.results ?? [];

      for (const r of risultati) {
        const tipoOggetto = (r.object_type ?? "").toUpperCase();
        if (tipoOggetto && !tipoOggetto.includes("APARTMENT") && !tipoOggetto.includes("HOUSE")) continue;

        const localita = trovaComune(r.city ?? null);
        if (!localita.comune) continue; // fuori Ticino o non riconosciuto

        await upsertAnnuncio({
          fonte: "flatfox",
          id_esterno: String(r.id),
          link: r.url ?? null,
          titolo: r.title ?? null,
          descrizione: r.description ?? null,
          affitto_netto: r.net_rent ?? null,
          spese: r.extra_costs ?? null,
          totale: r.gross_rent ?? (r.net_rent && r.extra_costs ? r.net_rent + r.extra_costs : r.net_rent ?? null),
          locali: r.number_of_rooms ?? null,
          mq: r.surface_living ?? null,
          via: r.street ?? null,
          npa: localita.npa,
          comune: localita.comune,
          distretto: localita.distretto,
          disponibile_dal: r.available_from ?? null,
          tipo: tipoOggetto.includes("HOUSE") ? "casa" : "appartamento",
          foto: (r.images ?? []).map((im) => im.image).filter((x): x is string => !!x),
        });
        importati++;
      }

      offset += RISULTATI_PER_PAGINA;
      if (!dati.next || risultati.length === 0) {
        pagineRestanti = false;
        offset = 0; // scansione completa: la prossima volta si riparte da capo
        break;
      }
    }

    await query(`UPDATE stato_fonti SET punto_ripresa = $2 WHERE fonte = 'flatfox'`, ["flatfox", String(offset)]);
    await segnaStatoFonte("flatfox", "ok");
    if (!pagineRestanti) await disattivaNonVisti("flatfox");
    return { importati, pagineRestanti };
  } catch (e) {
    await segnaStatoFonte("flatfox", "errore", e instanceof Error ? e.message : String(e));
    throw e;
  }
}
