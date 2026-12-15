import { upsertAnnuncio, segnaStatoFonte, disattivaNonVisti } from "./ingest";
import { COMUNI } from "./comuni";
import { query } from "./db";

const BASE_URL = "https://flatfox.ch/api/v1/public-listing/";
// Limite prudente per restare dentro i tempi delle funzioni serverless Hobby.
const PAGINE_PER_CHIAMATA = 3;
const RISULTATI_PER_PAGINA = 50;
// Gli 8 distretti ticinesi, nel nome esatto richiesto dal filtro "district"
// dell'API Flatfox (verificato su /api/v1/seo-manifest/).
const DISTRETTI_TICINO = "Bellinzona,Blenio,Leventina,Locarno,Lugano,Mendrisio,Riviera,Vallemaggia";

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

type ImmagineFlatfox = {
  url?: string;
};

type RisultatoFlatfox = {
  pk: number | string;
  url?: string; // percorso relativo, es. "/en/flat/.../123/"
  public_title?: string;
  description?: string;
  object_category?: string; // "APARTMENT" | "HOUSE" | ...
  rent_net?: number;
  rent_charges?: number;
  rent_gross?: number;
  number_of_rooms?: string | number;
  surface_living?: number;
  street?: string;
  zipcode?: number | string;
  city?: string;
  moving_date?: string;
  images?: ImmagineFlatfox[];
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
      url.searchParams.set("district", DISTRETTI_TICINO);
      url.searchParams.set("object_category", "APARTMENT,HOUSE");
      url.searchParams.set("offer_type", "RENT");
      url.searchParams.set("status", "act");
      url.searchParams.set("expand", "images");
      url.searchParams.set("limit", String(RISULTATI_PER_PAGINA));
      url.searchParams.set("offset", String(offset));

      const risposta = await fetch(url.toString(), {
        headers: { Accept: "application/json", "User-Agent": "casa-ticino-app/1.0" },
      });
      if (!risposta.ok) throw new Error(`Flatfox HTTP ${risposta.status}`);
      const dati = (await risposta.json()) as { results?: RisultatoFlatfox[]; next?: string | null };
      const risultati = dati.results ?? [];

      for (const r of risultati) {
        const categoria = (r.object_category ?? "").toUpperCase();

        const localita = trovaComune(r.city ?? String(r.zipcode ?? ""));
        if (!localita.comune) continue; // fuori Ticino o non riconosciuto

        const netto = r.rent_net ?? null;
        const spese = r.rent_charges ?? null;
        const totale = r.rent_gross ?? (netto != null && spese != null ? netto + spese : netto);

        await upsertAnnuncio({
          fonte: "flatfox",
          id_esterno: String(r.pk),
          link: r.url ? `https://flatfox.ch${r.url}` : null,
          titolo: r.public_title ?? null,
          descrizione: r.description ?? null,
          affitto_netto: netto,
          spese: spese,
          totale: totale,
          locali: r.number_of_rooms != null ? Number(r.number_of_rooms) : null,
          mq: r.surface_living ?? null,
          via: r.street ?? null,
          npa: localita.npa,
          comune: localita.comune,
          distretto: localita.distretto,
          disponibile_dal: r.moving_date ?? null,
          tipo: categoria === "HOUSE" ? "casa" : "appartamento",
          foto: (r.images ?? []).map((im) => im.url).filter((x): x is string => !!x),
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
