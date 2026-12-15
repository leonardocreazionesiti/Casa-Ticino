"use client";
import { useEffect, useMemo, useState } from "react";
import CardAnnuncio from "@/components/CardAnnuncio";
import FiltriBar, { FILTRI_INIZIALI, type Filtri } from "@/components/FiltriBar";
import TabBar from "@/components/TabBar";
import Logo from "@/components/Logo";
import type { Annuncio } from "@/lib/types";

export default function PaginaAnnunci() {
  const [filtri, setFiltri] = useState<Filtri>(FILTRI_INIZIALI);
  const [annunci, setAnnunci] = useState<Annuncio[]>([]);
  const [preferitiId, setPreferitiId] = useState<Set<number>>(new Set());
  const [caricando, setCaricando] = useState(true);

  const queryString = useMemo(() => {
    const p = new URLSearchParams();
    filtri.comuni.forEach((c) => p.append("comune", c));
    if (filtri.q) p.set("q", filtri.q);
    if (filtri.prezzoMin) p.set("prezzoMin", filtri.prezzoMin);
    if (filtri.prezzoMax) p.set("prezzoMax", filtri.prezzoMax);
    if (filtri.localiMin) p.set("localiMin", filtri.localiMin);
    if (filtri.mqMin) p.set("mqMin", filtri.mqMin);
    if (filtri.disponibileDa) p.set("disponibileDa", filtri.disponibileDa);
    if (filtri.subentro) p.set("subentro", filtri.subentro);
    if (filtri.fonte) p.set("fonte", filtri.fonte);
    if (filtri.soloNuovi) p.set("soloNuovi", "si");
    p.set("ordina", filtri.ordina);
    return p.toString();
  }, [filtri]);

  useEffect(() => {
    setCaricando(true);
    fetch(`/api/annunci?${queryString}`)
      .then((r) => r.json())
      .then((d) => setAnnunci(d.annunci ?? []))
      .finally(() => setCaricando(false));
  }, [queryString]);

  useEffect(() => {
    fetch("/api/preferiti")
      .then((r) => r.json())
      .then((d) => setPreferitiId(new Set((d.preferiti ?? []).map((p: { annuncio_id: number }) => p.annuncio_id))));
  }, []);

  async function toggleCuore(id: number) {
    const eraPreferito = preferitiId.has(id);
    const nuovi = new Set(preferitiId);
    if (eraPreferito) {
      nuovi.delete(id);
      await fetch(`/api/preferiti?annuncioId=${id}`, { method: "DELETE" });
    } else {
      nuovi.add(id);
      await fetch("/api/preferiti", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ annuncioId: id }),
      });
    }
    setPreferitiId(nuovi);
  }

  return (
    <div className="contenitore" style={{ paddingBottom: 70 }}>
      <div className="intestazione">
        <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
          <Logo altezza={32} />
        </div>
        <form action="/api/logout" method="post" onSubmit={async (e) => { e.preventDefault(); await fetch("/api/logout", { method: "POST" }); location.href = "/login"; }}>
          <button className="pulsante secondario" style={{ padding: "6px 10px", fontSize: 13 }}>Esci</button>
        </form>
      </div>

      <FiltriBar filtri={filtri} onCambia={setFiltri} />

      <div style={{ marginTop: 12 }}>
        {caricando && <p>Caricamento…</p>}
        {!caricando && annunci.length === 0 && <p>Nessun annuncio trovato con questi filtri.</p>}
        {annunci.map((a) => (
          <CardAnnuncio key={a.id} annuncio={a} preferito={preferitiId.has(a.id)} onToggleCuore={toggleCuore} />
        ))}
      </div>

      <TabBar />
    </div>
  );
}
