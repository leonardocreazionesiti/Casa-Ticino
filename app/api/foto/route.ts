import { NextRequest, NextResponse } from "next/server";
import { getVercelOidcToken } from "@vercel/oidc";

export const maxDuration = 30;

// Lo store Blob delle foto inserite a mano è privato: questa route fa da
// tramite, autenticata con OIDC lato server, per mostrarle solo agli utenti
// già loggati (la sessione è già verificata dal middleware su ogni pagina/API).
export async function GET(richiesta: NextRequest) {
  const url = richiesta.nextUrl.searchParams.get("url");
  if (!url) return NextResponse.json({ errore: "Parametro url richiesto" }, { status: 400 });

  let destinazione: URL;
  try {
    destinazione = new URL(url);
  } catch {
    return NextResponse.json({ errore: "URL non valido" }, { status: 400 });
  }
  if (!destinazione.hostname.endsWith(".private.blob.vercel-storage.com")) {
    return NextResponse.json({ errore: "URL non consentito" }, { status: 400 });
  }

  const token = await getVercelOidcToken();
  const risposta = await fetch(destinazione, { headers: { Authorization: `Bearer ${token}` } });
  if (!risposta.ok || !risposta.body) {
    return NextResponse.json({ errore: "Foto non trovata" }, { status: risposta.status || 404 });
  }

  return new NextResponse(risposta.body, {
    headers: {
      "Content-Type": risposta.headers.get("content-type") ?? "application/octet-stream",
      "Cache-Control": "private, max-age=3600",
    },
  });
}
