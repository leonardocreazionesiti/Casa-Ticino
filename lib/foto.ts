// Le foto caricate a mano vivono in uno store Blob privato: vanno mostrate
// tramite il proxy autenticato /api/foto. Le foto delle altre fonti (Flatfox,
// email) sono link diretti alla fonte originale e si mostrano così come sono.
export function urlFoto(foto: string): string {
  if (foto.includes(".private.blob.vercel-storage.com")) {
    return `/api/foto?url=${encodeURIComponent(foto)}`;
  }
  return foto;
}
