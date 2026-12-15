"use client";
import { useState } from "react";
import type { Annuncio } from "@/lib/types";
import { urlFoto } from "@/lib/foto";

export default function CardAnnuncio({
  annuncio,
  preferito,
  onToggleCuore,
}: {
  annuncio: Annuncio;
  preferito: boolean;
  onToggleCuore: (id: number) => void;
}) {
  const [attesa, setAttesa] = useState(false);

  async function cuore() {
    setAttesa(true);
    await onToggleCuore(annuncio.id);
    setAttesa(false);
  }

  const foto = annuncio.foto ?? [];

  return (
    <div className="card" style={{ position: "relative" }}>
      <button
        onClick={cuore}
        disabled={attesa}
        aria-label="Preferito"
        style={{
          position: "absolute",
          top: 10,
          right: 10,
          background: "white",
          borderRadius: "50%",
          width: 36,
          height: 36,
          border: "1px solid #d9e0e7",
          fontSize: 18,
        }}
      >
        {preferito ? "❤️" : "🤍"}
      </button>
      {foto.length > 0 && (
        <div className="galleria-foto-scorrevole">
          {foto.map((f, i) => (
            // eslint-disable-next-line @next/next/no-img-element
            <img key={i} src={urlFoto(f)} alt="" style={{ height: 160, borderRadius: 10, objectFit: "cover" }} />
          ))}
        </div>
      )}
      <div style={{ fontWeight: 700, fontSize: 16 }}>
        {annuncio.via ? `${annuncio.via}, ` : ""}{annuncio.comune ?? "Comune non indicato"}
      </div>
      <div style={{ color: "#555", fontSize: 14, margin: "4px 0" }}>
        {annuncio.locali ? `${annuncio.locali} locali` : ""} {annuncio.mq ? `· ${annuncio.mq} m²` : ""}
      </div>
      <div style={{ fontWeight: 700, color: "var(--blu)" }}>
        {annuncio.totale ? `CHF ${Math.round(annuncio.totale).toLocaleString("it-CH")}.–` : "Prezzo non indicato"}
      </div>
      {!annuncio.attivo && <div style={{ color: "#b35", fontSize: 13, marginTop: 4 }}>Non più disponibile</div>}
      <div style={{ fontSize: 12, color: "#888", marginTop: 6 }}>{annuncio.fonte}</div>
      {annuncio.link && (
        <a href={annuncio.link} target="_blank" rel="noreferrer" style={{ fontSize: 13 }}>
          Vedi annuncio originale →
        </a>
      )}
    </div>
  );
}
