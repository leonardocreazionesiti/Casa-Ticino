"use client";
import { useState } from "react";
import SceltaZone from "./SceltaZone";
import { COMUNI, DISTRETTI } from "@/lib/comuni";

const SUGGERIMENTI_RICERCA = [...new Set([...DISTRETTI, ...COMUNI.map((c) => c.nome)])];

export type Filtri = {
  comuni: string[];
  q: string;
  prezzoMin: string;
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
  prezzoMin: "",
  prezzoMax: "",
  localiMin: "",
  mqMin: "",
  disponibileDa: "",
  subentro: "",
  fonte: "",
  soloNuovi: false,
  ordina: "migliori",
};

const SCELTE_LOCALI = ["1", "1.5", "2", "2.5", "3", "3.5", "4", "4.5", "5"];
const SCELTE_MQ = ["40", "60", "80", "100", "120", "150", "200"];

const PREZZO_SCALA_MIN = 0;
const PREZZO_SCALA_MAX = 15000;
const PREZZO_PASSO = 50;

function formattaPrezzo(v: number) {
  return v >= PREZZO_SCALA_MAX ? `${v.toLocaleString("it-CH")}+` : v.toLocaleString("it-CH");
}

function CursorePrezzo({
  min,
  max,
  onCambia,
}: {
  min: string;
  max: string;
  onCambia: (min: string, max: string) => void;
}) {
  const valMin = min ? Number(min) : PREZZO_SCALA_MIN;
  const valMax = max ? Number(max) : PREZZO_SCALA_MAX;

  function cambiaMin(v: number) {
    const nuovoMin = Math.min(v, valMax);
    onCambia(nuovoMin <= PREZZO_SCALA_MIN ? "" : String(nuovoMin), max);
  }
  function cambiaMax(v: number) {
    const nuovoMax = Math.max(v, valMin);
    onCambia(min, nuovoMax >= PREZZO_SCALA_MAX ? "" : String(nuovoMax));
  }

  return (
    <div style={{ marginBottom: 10 }}>
      <span className="etichetta">Prezzo (CHF/mese)</span>
      <div style={{ display: "flex", justifyContent: "space-between", fontWeight: 600, color: "var(--blu)", marginBottom: 6 }}>
        <span>CHF {formattaPrezzo(valMin)}</span>
        <span>CHF {formattaPrezzo(valMax)}</span>
      </div>
      <div className="cursore-prezzo">
        <div
          className="cursore-prezzo-traccia-attiva"
          style={{
            left: `${(valMin / PREZZO_SCALA_MAX) * 100}%`,
            right: `${100 - (valMax / PREZZO_SCALA_MAX) * 100}%`,
          }}
        />
        <input
          type="range"
          min={PREZZO_SCALA_MIN}
          max={PREZZO_SCALA_MAX}
          step={PREZZO_PASSO}
          value={valMin}
          onChange={(e) => cambiaMin(Number(e.target.value))}
        />
        <input
          type="range"
          min={PREZZO_SCALA_MIN}
          max={PREZZO_SCALA_MAX}
          step={PREZZO_PASSO}
          value={valMax}
          onChange={(e) => cambiaMax(Number(e.target.value))}
        />
      </div>
    </div>
  );
}

function RigaChip({
  etichetta,
  mostraPiu,
  valori,
  valoreAttivo,
  onScegli,
}: {
  etichetta: string;
  mostraPiu?: boolean;
  valori: string[];
  valoreAttivo: string;
  onScegli: (v: string) => void;
}) {
  return (
    <div>
      <span className="etichetta">{etichetta}</span>
      <div className="filtro-chip-riga">
        <button
          className={valoreAttivo === "" ? "filtro-chip attivo" : "filtro-chip"}
          onClick={() => onScegli("")}
        >
          Tutti
        </button>
        {valori.map((v) => (
          <button
            key={v}
            className={valoreAttivo === v ? "filtro-chip attivo" : "filtro-chip"}
            onClick={() => onScegli(valoreAttivo === v ? "" : v)}
          >
            {v}
            {mostraPiu ? "+" : ""}
          </button>
        ))}
      </div>
    </div>
  );
}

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
          <option value="mq_asc">m² crescenti</option>
          <option value="locali_asc">Locali crescenti</option>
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

      <RigaChip
        etichetta="Locali (minimo)"
        mostraPiu
        valori={SCELTE_LOCALI}
        valoreAttivo={filtri.localiMin}
        onScegli={(v) => onCambia({ ...filtri, localiMin: v, ordina: v ? "locali_asc" : filtri.ordina })}
      />
      <RigaChip
        etichetta="m² (minimo)"
        mostraPiu
        valori={SCELTE_MQ}
        valoreAttivo={filtri.mqMin}
        onScegli={(v) => onCambia({ ...filtri, mqMin: v, ordina: v ? "mq_asc" : filtri.ordina })}
      />

      <CursorePrezzo min={filtri.prezzoMin} max={filtri.prezzoMax} onCambia={(min, max) => onCambia({ ...filtri, prezzoMin: min, prezzoMax: max })} />

      <input className="campo" placeholder="Disponibile dal" type="date" value={filtri.disponibileDa} onChange={(e) => imposta("disponibileDa", e.target.value)} />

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
