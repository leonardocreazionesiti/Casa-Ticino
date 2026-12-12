import { NextRequest, NextResponse } from "next/server";
import { put } from "@vercel/blob";

export const maxDuration = 30;

// Carica una foto di un annuncio inserito a mano (es. da uno screenshot Facebook)
// su Vercel Blob e restituisce l'URL pubblico da salvare in annunci.foto.
// Le foto di Flatfox ed email restano invece link diretti alla fonte originale,
// come richiesto da CLAUDE.md ("foto: solo URL"): questa route serve solo
// per gli inserimenti manuali, dove non esiste già un URL immagine.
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

  const blob = await put(`annunci-manuali/${nomeFile}`, richiesta.body, {
    access: "public",
    addRandomSuffix: true,
    contentType: tipo,
  });

  return NextResponse.json(blob);
}
