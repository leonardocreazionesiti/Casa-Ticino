"use client";
import { useState } from "react";
import SceltaZone from "./SceltaZone";
import { COMUNI, DISTRETTI } from "@/lib/comuni";

const SUGGERIMENTI_RICERCA = [...new Set([...DISTRETTI, ...COMUNI.map((c) => c.nome)])];

export type Filtri = {
  comuni: string[];
  q: string;
  prezzoMax: string;
  localiMin: string;
  mqMin: string;
  disponibileDa: string;
  subentro: string;
  fonte: string;
  soloNuovi: boolean;
  ordina: string;
};

export const FILTRI_INIZIALI: Filtri = {
  comuni: [],
  q: "",
  prezzoMax: "",
  localiMin: "",
  mqMin: "",
  disponibileDa: "",
  subentro: "",
  fonte: "",
  soloNuovi: false,
  ordina: "migliori",
};

export default function FiltriBar({ filtri, onCambia }: { filtri: Filtri; onCambia: (f: Filtri) => void }) {
  const [zoneAperte, setZoneAperte] = useState(false);

  function imposta<K extends keyof Filtri>(campo: K, valore: Filtri[K]) {
    onCambia({ ...filtri, [campo]: valore });
  }

  return (
    <div>
      <div style={{ display: "flex", gap: 8, marginBottom: 10, flexWrap: "wrap" }}>
        <button className="pulsante secondario" onClick={() => setZoneAperte((v) => !v)}>
          Zone {filtri.comuni.length > 0 ? `(${filtri.comuni.length})` : ""}
        </button>
        <select className="campo" style={{ width: "auto" }} value={filtri.ordina} onChange={(e) => imposta("ordina", e.target.value)}>
          <option value="migliori">Migliori recenti</option>
          <option value="data">Più recenti</option>
          <option value="prezzo">Prezzo crescente</option>
          <option value="mq">m² decrescenti</option>
        </select>
        <label style={{ display: "flex", alignItems: "center", gap: 4, fontSize: 14 }}>
          <input type="checkbox" checked={filtri.soloNuovi} onChange={(e) => imposta("soloNuovi", e.target.checked)} />
          Solo nuovi
        </label>
      </div>

      {zoneAperte && (
        <div className="card">
          <SceltaZone comuniScelti={filtri.comuni} onCambia={(c) => imposta("comuni", c)} />
        </div>
      )}

      <input
        className="campo"
        placeholder="Cerca comune, distretto, via…"
        value={filtri.q}
        onChange={(e) => imposta("q", e.target.value)}
        list="suggerimenti-ricerca"
      />
      <datalist id="suggerimenti-ricerca">
        {SUGGERIMENTI_RICERCA.map((nome) => (
          <option key={nome} value={nome} />
        ))}
      </datalist>

      <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 8 }}>
        <input className="campo" placeholder="Prezzo max CHF" type="number" value={filtri.prezzoMax} onChange={(e) => imposta("prezzoMax", e.target.value)} />
        <input className="campo" placeholder="Locali min" type="number" step="0.5" value={filtri.localiMin} onChange={(e) => imposta("localiMin", e.target.value)} />
        <input className="campo" placeholder="m² min" type="number" value={filtri.mqMin} onChange={(e) => imposta("mqMin", e.target.value)} />
        <input className="campo" placeholder="Disponibile dal" type="date" value={filtri.disponibileDa} onChange={(e) => imposta("disponibileDa", e.target.value)} />
      </div>

      <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 8 }}>
        <select className="campo" value={filtri.subentro} onChange={(e) => imposta("subentro", e.target.value)}>
          <option value="">Subentro: tutti</option>
          <option value="si">Subentro: sì</option>
          <option value="no">Subentro: no</option>
          <option value="non_indicato">Subentro: non indicato</option>
        </select>
        <select className="campo" value={filtri.fonte} onChange={(e) => imposta("fonte", e.target.value)}>
          <option value="">Fonte: tutte</option>
          <option value="flatfox">Flatfox</option>
          <option value="homegate">Homegate</option>
          <option value="immoscout24">ImmoScout24</option>
          <option value="manuale">Manuale</option>
        </select>
      </div>
    </div>
  );
}
