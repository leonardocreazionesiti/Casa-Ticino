import { ImapFlow } from "imapflow";
import { simpleParser } from "mailparser";
import { upsertAnnuncio, segnaStatoFonte } from "./ingest";
import { COMUNI } from "./comuni";

function trovaComune(testo: string): { npa: string | null; comune: string | null; distretto: string | null } {
  const npaMatch = testo.match(/\b(6[0-9]{3})\s+([A-Za-zÀ-ÿ'’\- ]+)/);
  if (npaMatch) {
    const c = COMUNI.find((c) => c.npa === npaMatch[1]);
    if (c) return { npa: c.npa, comune: c.nome, distretto: c.distretto };
  }
  const match = COMUNI.find((c) => testo.toLowerCase().includes(c.nome.toLowerCase()));
  if (match) return { npa: match.npa, comune: match.nome, distretto: match.distretto };
  return { npa: null, comune: null, distretto: null };
}

function numero(testo: string | undefined | null): number | null {
  if (!testo) return null;
  const n = Number(testo.replace(/[^\d.,]/g, "").replace(/'/g, "").replace(",", "."));
  return Number.isFinite(n) ? n : null;
}

/** Estrae i dati di un annuncio Homegate dal testo semplice dell'email di avviso. */
function estraiHomegate(fonte: "homegate", testo: string, link: string | null) {
  const via = testo.match(/(?:Indirizzo|Via)[:\s]+([^\n]+)/i)?.[1]?.trim() ?? null;
  const prezzo = numero(testo.match(/CHF\s*([\d'.,]+)/i)?.[1]);
  const locali = numero(testo.match(/([\d.]+)\s*locali/i)?.[1]);
  const mq = numero(testo.match(/([\d.]+)\s*m²/i)?.[1]);
  const titolo = testo.split("\n").find((r) => r.trim().length > 5)?.trim() ?? null;
  const localita = trovaComune(testo);
  return {
    fonte,
    link,
    titolo,
    via,
    totale: prezzo,
    locali,
    mq,
    ...localita,
  };
}

/** Estrae i dati di un annuncio ImmoScout24 dal testo semplice dell'email di avviso. */
function estraiImmoScout(fonte: "immoscout24", testo: string, link: string | null) {
  const via = testo.match(/(?:Indirizzo|Via|Address)[:\s]+([^\n]+)/i)?.[1]?.trim() ?? null;
  const prezzo = numero(testo.match(/CHF\s*([\d'.,]+)/i)?.[1]);
  const locali = numero(testo.match(/([\d.]+)\s*(?:Zimmer|locali|rooms)/i)?.[1]);
  const mq = numero(testo.match(/([\d.]+)\s*m²/i)?.[1]);
  const titolo = testo.split("\n").find((r) => r.trim().length > 5)?.trim() ?? null;
  const localita = trovaComune(testo);
  return {
    fonte,
    link,
    titolo,
    via,
    totale: prezzo,
    locali,
    mq,
    ...localita,
  };
}

function estraiLink(html: string | undefined, dominio: string): string | null {
  if (!html) return null;
  const m = html.match(new RegExp(`https?://[^"'\\s]*${dominio}[^"'\\s]*`, "i"));
  return m ? m[0] : null;
}

/** Legge la casella Gmail dedicata e importa gli annunci dalle email di avviso Homegate/ImmoScout24. */
export async function importaEmail(): Promise<{ importati: number }> {
  const host = process.env.IMAP_HOST || "imap.gmail.com";
  const port = Number(process.env.IMAP_PORT || 993);
  const user = process.env.IMAP_USER;
  const pass = process.env.IMAP_APP_PASSWORD;
  if (!user || !pass) {
    await segnaStatoFonte("homegate", "errore", "IMAP non configurato");
    await segnaStatoFonte("immoscout24", "errore", "IMAP non configurato");
    return { importati: 0 };
  }

  const client = new ImapFlow({ host, port, secure: true, auth: { user, pass }, logger: false });
  let importati = 0;

  try {
    await client.connect();
    const lock = await client.getMailboxLock("INBOX");
    try {
      const dueSettimaneFa = new Date(Date.now() - 14 * 24 * 60 * 60 * 1000);
      for await (const messaggio of client.fetch({ since: dueSettimaneFa }, { source: true, envelope: true })) {
        const mittente = messaggio.envelope?.from?.[0]?.address?.toLowerCase() ?? "";
        const parsato = await simpleParser(messaggio.source);
        const testo = parsato.text ?? "";
        const html = typeof parsato.html === "string" ? parsato.html : undefined;

        if (mittente.includes("homegate")) {
          const link = estraiLink(html, "homegate.ch");
          const dati = estraiHomegate("homegate", testo, link);
          if (dati.via || dati.totale) {
            await upsertAnnuncio({ ...dati, tipo: "appartamento", id_esterno: link ?? undefined });
            importati++;
          }
        } else if (mittente.includes("immoscout24") || mittente.includes("immoscout")) {
          const link = estraiLink(html, "immoscout24.ch");
          const dati = estraiImmoScout("immoscout24", testo, link);
          if (dati.via || dati.totale) {
            await upsertAnnuncio({ ...dati, tipo: "appartamento", id_esterno: link ?? undefined });
            importati++;
          }
        }
      }
    } finally {
      lock.release();
    }
    await client.logout();
    await segnaStatoFonte("homegate", "ok");
    await segnaStatoFonte("immoscout24", "ok");
    return { importati };
  } catch (e) {
    const errore = e instanceof Error ? e.message : String(e);
    await segnaStatoFonte("homegate", "errore", errore);
    await segnaStatoFonte("immoscout24", "errore", errore);
    throw e;
  }
}
