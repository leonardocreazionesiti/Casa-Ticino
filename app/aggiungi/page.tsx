"use client";
import { useRef, useState } from "react";
import TabBar from "@/components/TabBar";
import { estraiDaTesto } from "@/lib/estrazione-testo";
import { DISTRETTI, comuniPerDistretto } from "@/lib/comuni";
import { urlFoto } from "@/lib/foto";
import type { BozzaAnnuncio } from "@/lib/types";

export default function PaginaAggiungi() {
  const [testoIncollato, setTestoIncollato] = useState("");
  const [bozza, setBozza] = useState<BozzaAnnuncio>({});
  const [elaborandoOcr, setElaborandoOcr] = useState(false);
  const [caricandoFoto, setCaricandoFoto] = useState(false);
  const [erroreFoto, setErroreFoto] = useState<string | null>(null);
  const [salvato, setSalvato] = useState(false);
  const inputFile = useRef<HTMLInputElement>(null);

  function analizzaTesto(testo: string) {
    setTestoIncollato(testo);
    setBozza((b) => ({ ...estraiDaTesto(testo), foto: b.foto }));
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

  async function caricaFoto(file: File) {
    const tipiConsentiti = ["image/jpeg", "image/png", "image/webp"];
    if (!tipiConsentiti.includes(file.type)) {
      setErroreFoto("Formato immagine non supportato (usa JPEG, PNG o WebP).");
      return;
    }
    setErroreFoto(null);
    setCaricandoFoto(true);
    try {
      const risposta = await fetch(`/api/upload?filename=${encodeURIComponent(file.name)}`, {
        method: "POST",
        headers: { "Content-Type": file.type },
        body: file,
      });
      if (!risposta.ok) throw new Error("Caricamento non riuscito");
      const blob = await risposta.json();
      setBozza((b) => ({ ...b, foto: [...(b.foto ?? []), blob.url] }));
    } catch {
      setErroreFoto("Caricamento della foto non riuscito. Riprova.");
    } finally {
      setCaricandoFoto(false);
    }
  }

  function rimuoviFoto(url: string) {
    setBozza((b) => ({ ...b, foto: (b.foto ?? []).filter((f) => f !== url) }));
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

      <label className="etichetta">Screenshot da leggere (opzionale)</label>
      <input
        ref={inputFile}
        type="file"
        accept="image/*"
        className="campo"
        onChange={(e) => e.target.files?.[0] && analizzaImmagine(e.target.files[0])}
      />
      {elaborandoOcr && <p>Lettura immagine in corso…</p>}

      <div className="card">
        <label className="etichetta">Foto dell&apos;annuncio</label>
        <input
          type="file"
          accept="image/jpeg,image/png,image/webp"
          multiple
          className="campo"
          onChange={(e) => {
            const file = e.target.files?.[0];
            if (file) caricaFoto(file);
            e.target.value = "";
          }}
        />
        {caricandoFoto && <p>Caricamento foto…</p>}
        {erroreFoto && <p className="errore">{erroreFoto}</p>}
        {(bozza.foto?.length ?? 0) > 0 && (
          <div style={{ display: "flex", gap: 8, flexWrap: "wrap", marginBottom: 10 }}>
            {bozza.foto!.map((url) => (
              // eslint-disable-next-line @next/next/no-img-element
              <div key={url} style={{ position: "relative" }}>
                <img src={urlFoto(url)} alt="" style={{ width: 80, height: 80, objectFit: "cover", borderRadius: 8 }} />
                <button
                  type="button"
                  onClick={() => rimuoviFoto(url)}
                  aria-label="Rimuovi foto"
                  style={{ position: "absolute", top: -6, right: -6, borderRadius: "50%", width: 22, height: 22, border: "1px solid #d9e0e7", background: "white", fontSize: 12, padding: 0 }}
                >
                  ✕
                </button>
              </div>
            ))}
          </div>
        )}
      </div>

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

      <button className="pulsante" style={{ width: "100%" }} onClick={salva} disabled={caricandoFoto}>Salva annuncio</button>
      {salvato && <p style={{ color: "var(--verde)" }}>Annuncio salvato.</p>}

      <TabBar />
    </div>
  );
}
