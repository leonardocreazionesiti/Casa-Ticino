import { NextRequest, NextResponse } from "next/server";
import { put } from "@vercel/blob";

export const maxDuration = 30;

// Lo store Blob collegato al progetto è privato: l'SDK si autentica da solo
// con OIDC (nessun token statico necessario). Lo storeId è stato creato con
// un prefisso personalizzato dal pannello Vercel, quindi lo passiamo esplicito.
const STORE_ID = process.env.CASA_TICINO_STORE_ID ?? process.env.BLOB_STORE_ID;

// Carica una foto di un annuncio inserito a mano (es. da uno screenshot Facebook)
// su Vercel Blob e restituisce il pathname da salvare in annunci.foto. Le foto
// vengono poi mostrate solo tramite /api/foto (richiede sessione), perché lo
// store è privato. Le foto di Flatfox ed email restano invece link diretti
// alla fonte originale, come richiesto da CLAUDE.md ("foto: solo URL").
export async function POST(richiesta: NextRequest) {
  const nomeFile = richiesta.nextUrl.searchParams.get("filename");
  if (!nomeFile) {
    return NextResponse.json({ errore: "Parametro filename richiesto" }, { status: 400 });
  }
  if (!richiesta.body) {
    return NextResponse.json({ errore: "Corpo della richiesta vuoto" }, { status: 400 });
  }

  const tipiConsentiti = ["image/jpeg", "image/png", "image/webp"];
  const tipo = richiesta.headers.get("content-type") ?? "";
  if (!tipiConsentiti.includes(tipo)) {
    return NextResponse.json({ errore: "Formato immagine non supportato" }, { status: 400 });
  }

  try {
    const blob = await put(`annunci-manuali/${nomeFile}`, richiesta.body, {
      access: "private",
      addRandomSuffix: true,
      contentType: tipo,
      storeId: STORE_ID,
    });
    return NextResponse.json(blob);
  } catch (e) {
    return NextResponse.json(
      { errore: `Caricamento non riuscito: ${e instanceof Error ? e.message : String(e)}` },
      { status: 500 }
    );
  }
}
