"use client";
import { useEffect, useState } from "react";
import TabBar from "@/components/TabBar";

type Stato = { fonte: string; ultimo_aggiornamento: string | null; ultimo_esito: string | null; ultimo_errore: string | null };

export default function PaginaStato() {
  const [stato, setStato] = useState<Stato[]>([]);
  const [aggiornando, setAggiornando] = useState(false);

  function ricarica() {
    fetch("/api/stato").then((r) => r.json()).then((d) => setStato(d.stato ?? []));
  }

  useEffect(ricarica, []);

  async function aggiornaOra() {
    setAggiornando(true);
    try {
      await fetch("/api/aggiorna", { method: "POST" });
    } finally {
      setAggiornando(false);
      ricarica();
    }
  }

  return (
    <div className="contenitore" style={{ paddingBottom: 70 }}>
      <h1 style={{ fontSize: 20 }}>Stato delle fonti</h1>
      <button className="pulsante" style={{ width: "100%", marginBottom: 12 }} onClick={aggiornaOra} disabled={aggiornando}>
        {aggiornando ? "Aggiornamento in corso…" : "Aggiorna ora"}
      </button>

      {stato.map((s) => (
        <div className="card" key={s.fonte}>
          <div style={{ fontWeight: 700, textTransform: "capitalize" }}>{s.fonte}</div>
          <div style={{ fontSize: 14, color: "#555" }}>
            Ultimo aggiornamento: {s.ultimo_aggiornamento ? new Date(s.ultimo_aggiornamento).toLocaleString("it-CH") : "mai"}
          </div>
          <div style={{ fontSize: 14, color: s.ultimo_esito === "errore" ? "var(--rosso)" : "var(--verde)" }}>
            {s.ultimo_esito === "errore" ? `Errore: ${s.ultimo_errore}` : s.ultimo_esito === "ok" ? "OK" : "In attesa"}
          </div>
        </div>
      ))}

      <TabBar />
    </div>
  );
}
