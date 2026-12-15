"use client";
import { useEffect } from "react";
import { usePathname } from "next/navigation";

// Ogni volta che l'app viene aperta o torna in primo piano (anche da sfondo),
// prova ad aggiornare le fonti da sola, senza bisogno del pulsante "Aggiorna
// ora". Un intervallo minimo tra un tentativo e l'altro evita di sovraccaricare
// le fonti se l'utente riapre l'app molte volte di seguito.
const CHIAVE_ULTIMO_TENTATIVO = "ct_ultimo_aggiornamento_auto";
const INTERVALLO_MINIMO_MS = 10 * 60 * 1000; // 10 minuti

function provaAggiornare() {
  try {
    const ultimo = Number(localStorage.getItem(CHIAVE_ULTIMO_TENTATIVO) ?? 0);
    if (Date.now() - ultimo < INTERVALLO_MINIMO_MS) return;
    localStorage.setItem(CHIAVE_ULTIMO_TENTATIVO, String(Date.now()));
  } catch {
    // localStorage non disponibile: aggiorna comunque, senza limitare la frequenza.
  }
  fetch("/api/aggiorna", { method: "POST" }).catch(() => {
    // Errore silenzioso: la pagina "Fonti" mostra comunque lo stato più recente.
  });
}

export default function AggiornaAutomatico() {
  const percorso = usePathname();
  const attivo = percorso !== "/login";

  useEffect(() => {
    if (!attivo) return;
    provaAggiornare();
    function alCambioVisibilita() {
      if (document.visibilityState === "visible") provaAggiornare();
    }
    document.addEventListener("visibilitychange", alCambioVisibilita);
    window.addEventListener("focus", provaAggiornare);
    return () => {
      document.removeEventListener("visibilitychange", alCambioVisibilita);
      window.removeEventListener("focus", provaAggiornare);
    };
  }, [attivo]);

  return null;
}
