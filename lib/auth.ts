import { scryptSync, timingSafeEqual } from "node:crypto";
import { query } from "./db";

function parseHash(hash: string): { salt: string; derivato: Buffer } | null {
  const parti = hash.split(":");
  if (parti.length !== 3 || parti[0] !== "scrypt") return null;
  return { salt: parti[1]!, derivato: Buffer.from(parti[2]!, "hex") };
}

export function verificaPassword(password: string, hashMemorizzato: string): boolean {
  const parsed = parseHash(hashMemorizzato);
  if (!parsed) return false;
  const calcolato = scryptSync(password, parsed.salt, parsed.derivato.length);
  if (calcolato.length !== parsed.derivato.length) return false;
  return timingSafeEqual(calcolato, parsed.derivato);
}

const UTENTI = [
  { nome: process.env.USER1_NAME ?? "", hash: process.env.USER1_HASH ?? "" },
  { nome: process.env.USER2_NAME ?? "", hash: process.env.USER2_HASH ?? "" },
].filter((u) => u.nome && u.hash);

const MAX_TENTATIVI = 5;
const BLOCCO_MINUTI = 15;

export async function tentaLogin(nomeUtente: string, password: string): Promise<{ ok: boolean; motivo?: string }> {
  const riga = await query<{ tentativi: number; bloccato_fino: string | null }>(
    `SELECT tentativi, bloccato_fino FROM tentativi_login WHERE utente = $1`,
    [nomeUtente]
  );
  const stato = riga[0];
  if (stato?.bloccato_fino && new Date(stato.bloccato_fino) > new Date()) {
    return { ok: false, motivo: "Troppi tentativi. Riprova più tardi." };
  }

  const utente = UTENTI.find((u) => u.nome === nomeUtente);
  const valido = utente ? verificaPassword(password, utente.hash) : false;

  if (!valido) {
    const tentativi = (stato?.tentativi ?? 0) + 1;
    const bloccatoFino = tentativi >= MAX_TENTATIVI ? new Date(Date.now() + BLOCCO_MINUTI * 60_000) : null;
    await query(
      `INSERT INTO tentativi_login (utente, tentativi, bloccato_fino) VALUES ($1, $2, $3)
       ON CONFLICT (utente) DO UPDATE SET tentativi = $2, bloccato_fino = $3`,
      [nomeUtente, tentativi, bloccatoFino]
    );
    return { ok: false, motivo: "Credenziali non valide." };
  }

  await query(`DELETE FROM tentativi_login WHERE utente = $1`, [nomeUtente]);
  return { ok: true };
}
