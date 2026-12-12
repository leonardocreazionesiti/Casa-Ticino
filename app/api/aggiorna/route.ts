import { NextResponse } from "next/server";
import { importaFlatfox } from "@/lib/flatfox";
import { importaEmail } from "@/lib/email-ingest";

export const maxDuration = 60;

export async function POST() {
  const risultati = { flatfox: null as unknown, email: null as unknown };
  try {
    risultati.flatfox = await importaFlatfox();
  } catch (e) {
    risultati.flatfox = { errore: e instanceof Error ? e.message : String(e) };
  }
  try {
    risultati.email = await importaEmail();
  } catch (e) {
    risultati.email = { errore: e instanceof Error ? e.message : String(e) };
  }
  return NextResponse.json(risultati);
}
