import { COMUNI } from "./comuni";
import type { BozzaAnnuncio } from "./types";

// Riconosce i campi di un annuncio da testo incollato o OCR (es. Facebook), con regex.
export function estraiDaTesto(testo: string): BozzaAnnuncio {
  const bozza: BozzaAnnuncio = {};

  const prezzo = testo.match(/CHF\s*([\d'.,]+)/i)?.[1];
  if (prezzo) bozza.totale = Number(prezzo.replace(/'/g, "").replace(",", "."));

  const locali = testo.match(/([\d.]+)\s*(?:locali|cam\.?|zimmer)/i)?.[1];
  if (locali) bozza.locali = Number(locali);

  const mq = testo.match(/([\d.]+)\s*m(?:q|²)/i)?.[1];
  if (mq) bozza.mq = Number(mq);

  const via = testo.match(/(?:via|viale|strada)\s+([^\n,]+)/i)?.[0];
  if (via) bozza.via = via.trim();

  const comuneTrovato = COMUNI.find((c) => testo.toLowerCase().includes(c.nome.toLowerCase()));
  if (comuneTrovato) {
    bozza.comune = comuneTrovato.nome;
    bozza.npa = comuneTrovato.npa;
    bozza.distretto = comuneTrovato.distretto;
  }

  const data = testo.match(/disponibile\s+dal\s+([0-9./-]+)/i)?.[1];
  if (data) bozza.disponibile_dal = data;

  if (/subentro/i.test(testo)) bozza.subentro = /no\s*subentro|senza subentro/i.test(testo) ? "no" : "si";

  if (/\bcasa\b|\bvilla\b/i.test(testo)) bozza.tipo = "casa";
  else bozza.tipo = "appartamento";

  const link = testo.match(/https?:\/\/\S+/)?.[0];
  if (link) bozza.link = link;

  const primaRiga = testo.split("\n").find((r) => r.trim().length > 5);
  if (primaRiga) bozza.titolo = primaRiga.trim();
  bozza.descrizione = testo.trim();

  return bozza;
}
