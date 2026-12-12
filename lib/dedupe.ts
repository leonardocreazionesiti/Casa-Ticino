// Chiave di deduplicazione: indirizzo + locali + m² + prezzo totale.
// Annunci con la stessa chiave vengono uniti conservando tutti i link.

function normalizzaTesto(v: string | null | undefined): string {
  return (v ?? "")
    .toLowerCase()
    .normalize("NFD")
    .replace(/[̀-ͯ]/g, "")
    .replace(/[^a-z0-9]+/g, " ")
    .trim();
}

function normalizzaNumero(v: number | null | undefined): string {
  if (v === null || v === undefined || Number.isNaN(v)) return "";
  return String(Math.round(v));
}

export function chiaveDoppione(a: {
  via: string | null;
  comune: string | null;
  locali: number | null;
  mq: number | null;
  totale: number | null;
}): string {
  return [
    normalizzaTesto(a.via),
    normalizzaTesto(a.comune),
    normalizzaNumero(a.locali),
    normalizzaNumero(a.mq),
    normalizzaNumero(a.totale),
  ].join("|");
}
