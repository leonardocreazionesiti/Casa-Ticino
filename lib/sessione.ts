// Firma e verifica del cookie di sessione con Web Crypto API (SubtleCrypto),
// compatibile sia con il runtime Node.js (API routes) sia con l'Edge runtime (middleware).

export const NOME_COOKIE = "ct_sessione";

function codificaTesto(testo: string): Uint8Array {
  return new TextEncoder().encode(testo);
}

function byteAEsadecimale(buffer: ArrayBuffer): string {
  return Array.from(new Uint8Array(buffer))
    .map((b) => b.toString(16).padStart(2, "0"))
    .join("");
}

async function chiaveHmac(): Promise<CryptoKey> {
  const segreto = process.env.SESSION_SECRET;
  if (!segreto) throw new Error("SESSION_SECRET non impostata");
  return crypto.subtle.importKey("raw", codificaTesto(segreto), { name: "HMAC", hash: "SHA-256" }, false, ["sign", "verify"]);
}

async function firma(valore: string): Promise<string> {
  const chiave = await chiaveHmac();
  const firmaBuffer = await crypto.subtle.sign("HMAC", chiave, codificaTesto(valore));
  return byteAEsadecimale(firmaBuffer);
}

export async function creaCookieSessione(nomeUtente: string): Promise<{ nome: string; valore: string }> {
  const scadenza = Date.now() + 30 * 24 * 60 * 60 * 1000;
  const payload = `${nomeUtente}.${scadenza}`;
  const firmato = `${payload}.${await firma(payload)}`;
  return { nome: NOME_COOKIE, valore: firmato };
}

function confrontoCostante(a: string, b: string): boolean {
  if (a.length !== b.length) return false;
  let diff = 0;
  for (let i = 0; i < a.length; i++) diff |= a.charCodeAt(i) ^ b.charCodeAt(i);
  return diff === 0;
}

export async function verificaCookieSessione(valore: string | undefined, utentiValidi: string[]): Promise<{ nome: string } | null> {
  if (!valore) return null;
  const parti = valore.split(".");
  if (parti.length !== 3) return null;
  const [nomeUtente, scadenzaStr, firmaRicevuta] = parti as [string, string, string];
  const payload = `${nomeUtente}.${scadenzaStr}`;
  const firmaAttesa = await firma(payload);
  if (!confrontoCostante(firmaRicevuta, firmaAttesa)) return null;
  const scadenza = Number(scadenzaStr);
  if (!Number.isFinite(scadenza) || scadenza < Date.now()) return null;
  if (!utentiValidi.includes(nomeUtente)) return null;
  return { nome: nomeUtente };
}

export function nomiUtentiValidi(): string[] {
  return [process.env.USER1_NAME, process.env.USER2_NAME].filter((n): n is string => !!n);
}
