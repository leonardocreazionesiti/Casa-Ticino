"use client";
import { useRef, useState } from "react";
import TabBar from "@/components/TabBar";
import { estraiDaTesto } from "@/lib/estrazione-testo";
import { DISTRETTI, comuniPerDistretto } from "@/lib/comuni";
import type { BozzaAnnuncio } from "@/lib/types";

export default function PaginaAggiungi() {
  const [testoIncollato, setTestoIncollato] = useState("");
  const [bozza, setBozza] = useState<BozzaAnnuncio>({});
  const [elaborandoOcr, setElaborandoOcr] = useState(false);
  const [salvato, setSalvato] = useState(false);
  const inputFile = useRef<HTMLInputElement>(null);

  function analizzaTesto(testo: string) {
    setTestoIncollato(testo);
    setBozza(estraiDaTesto(testo));
  }

  async function analizzaImmagine(file: File) {
    setElaborandoOcr(true);
    try {
      const { default: Tesseract } = await import("tesseract.js");
      const risultato = await Tesseract.recognize(file, "ita+eng+deu+fra");
      analizzaTesto(risultato.data.text);
    } catch {
      alert("Lettura dell'immagine non riuscita. Puoi comunque incollare il testo a mano.");
    } finally {
      setElaborandoOcr(false);
    }
  }

  function imposta<K extends keyof BozzaAnnuncio>(campo: K, valore: BozzaAnnuncio[K]) {
    setBozza((b) => ({ ...b, [campo]: valore }));
  }

  async function salva() {
    const r = await fetch("/api/annunci/manuale", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(bozza),
    });
    if (r.ok) {
      setSalvato(true);
      setBozza({});
      setTestoIncollato("");
    }
  }

  const comuniDelDistretto = bozza.distretto ? comuniPerDistretto(bozza.distretto) : [];

  return (
    <div className="contenitore" style={{ paddingBottom: 70 }}>
      <h1 style={{ fontSize: 20 }}>Aggiungi annuncio</h1>
      <p style={{ fontSize: 14, color: "#555" }}>Incolla il testo dell&apos;annuncio (es. da Facebook) oppure carica uno screenshot: i campi vengono precompilati, controllali prima di salvare.</p>

      <textarea className="campo" rows={5} placeholder="Incolla qui il testo dell'annuncio…" value={testoIncollato} onChange={(e) => analizzaTesto(e.target.value)} />

      <input
        ref={inputFile}
        type="file"
        accept="image/*"
        className="campo"
        onChange={(e) => e.target.files?.[0] && analizzaImmagine(e.target.files[0])}
      />
      {elaborandoOcr && <p>Lettura immagine in corso…</p>}

      <div className="card">
        <label className="etichetta">Titolo</label>
        <input className="campo" value={bozza.titolo ?? ""} onChange={(e) => imposta("titolo", e.target.value)} />

        <label className="etichetta">Via</label>
        <input className="campo" value={bozza.via ?? ""} onChange={(e) => imposta("via", e.target.value)} />

        <label className="etichetta">Distretto</label>
        <select className="campo" value={bozza.distretto ?? ""} onChange={(e) => imposta("distretto", e.target.value)}>
          <option value="">Scegli…</option>
          {DISTRETTI.map((d) => <option key={d} value={d}>{d}</option>)}
        </select>

        <label className="etichetta">Comune</label>
        <select className="campo" value={bozza.comune ?? ""} onChange={(e) => imposta("comune", e.target.value)}>
          <option value="">Scegli…</option>
          {comuniDelDistretto.map((c) => <option key={c.nome} value={c.nome}>{c.nome}</option>)}
        </select>

        <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 8 }}>
          <div>
            <label className="etichetta">Locali</label>
            <input className="campo" type="number" step="0.5" value={bozza.locali ?? ""} onChange={(e) => imposta("locali", Number(e.target.value))} />
          </div>
          <div>
            <label className="etichetta">m²</label>
            <input className="campo" type="number" value={bozza.mq ?? ""} onChange={(e) => imposta("mq", Number(e.target.value))} />
          </div>
          <div>
            <label className="etichetta">Affitto netto CHF</label>
            <input className="campo" type="number" value={bozza.affitto_netto ?? ""} onChange={(e) => imposta("affitto_netto", Number(e.target.value))} />
          </div>
          <div>
            <label className="etichetta">Totale CHF</label>
            <input className="campo" type="number" value={bozza.totale ?? ""} onChange={(e) => imposta("totale", Number(e.target.value))} />
          </div>
        </div>

        <label className="etichetta">Disponibile dal</label>
        <input className="campo" value={bozza.disponibile_dal ?? ""} onChange={(e) => imposta("disponibile_dal", e.target.value)} />

        <label className="etichetta">Subentro</label>
        <select className="campo" value={bozza.subentro ?? "non_indicato"} onChange={(e) => imposta("subentro", e.target.value as BozzaAnnuncio["subentro"])}>
          <option value="non_indicato">Non indicato</option>
          <option value="si">Sì</option>
          <option value="no">No</option>
        </select>

        <label className="etichetta">Link originale (opzionale)</label>
        <input className="campo" value={bozza.link ?? ""} onChange={(e) => imposta("link", e.target.value)} />

        <label className="etichetta">Descrizione</label>
        <textarea className="campo" rows={4} value={bozza.descrizione ?? ""} onChange={(e) => imposta("descrizione", e.target.value)} />
      </div>

      <button className="pulsante" style={{ width: "100%" }} onClick={salva}>Salva annuncio</button>
      {salvato && <p style={{ color: "var(--verde)" }}>Annuncio salvato.</p>}

      <TabBar />
    </div>
  );
}
