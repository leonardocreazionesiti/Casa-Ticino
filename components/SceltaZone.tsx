"use client";
import { useState } from "react";
import { DISTRETTI, comuniPerDistretto } from "@/lib/comuni";

export default function SceltaZone({
  comuniScelti,
  onCambia,
}: {
  comuniScelti: string[];
  onCambia: (comuni: string[]) => void;
}) {
  const [distrettoAperto, setDistrettoAperto] = useState<string | null>(null);
  const [ricerca, setRicerca] = useState("");

  if (!distrettoAperto) {
    return (
      <div className="griglia-comuni">
        {DISTRETTI.map((d) => {
          const scelti = comuniPerDistretto(d).filter((c) => comuniScelti.includes(c.nome)).length;
          return (
            <button key={d} className="riquadro-distretto" onClick={() => setDistrettoAperto(d)}>
              {d}
              {scelti > 0 && <div style={{ fontSize: 13, color: "var(--blu)", fontWeight: 400 }}>{scelti} comuni scelti</div>}
            </button>
          );
        })}
      </div>
    );
  }

  const comuni = comuniPerDistretto(distrettoAperto).filter((c) =>
    c.nome.toLowerCase().includes(ricerca.toLowerCase())
  );
  const tutti = comuniPerDistretto(distrettoAperto).map((c) => c.nome);
  const tuttoIlDistrettoScelto = tutti.every((n) => comuniScelti.includes(n));

  function toggleComune(nome: string) {
    if (comuniScelti.includes(nome)) onCambia(comuniScelti.filter((c) => c !== nome));
    else onCambia([...comuniScelti, nome]);
  }

  function toggleTuttoIlDistretto() {
    if (tuttoIlDistrettoScelto) onCambia(comuniScelti.filter((c) => !tutti.includes(c)));
    else onCambia([...new Set([...comuniScelti, ...tutti])]);
  }

  return (
    <div>
      <div style={{ display: "flex", gap: 8, marginBottom: 10 }}>
        <button className="pulsante secondario" onClick={() => setDistrettoAperto(null)}>← Distretti</button>
        <button className="pulsante" onClick={toggleTuttoIlDistretto}>
          {tuttoIlDistrettoScelto ? "Deseleziona distretto" : "Tutto il distretto"}
        </button>
      </div>
      {comuniPerDistretto(distrettoAperto).length > 20 && (
        <input
          className="campo"
          placeholder="Cerca comune…"
          value={ricerca}
          onChange={(e) => setRicerca(e.target.value)}
        />
      )}
      <div className="griglia-comuni">
        {comuni.map((c) => (
          <button
            key={c.nome}
            className={comuniScelti.includes(c.nome) ? "pulsante" : "pulsante secondario"}
            onClick={() => toggleComune(c.nome)}
          >
            {c.nome}
          </button>
        ))}
      </div>
      <button className="pulsante" style={{ width: "100%", marginTop: 12 }} onClick={() => setDistrettoAperto(null)}>
        Conferma
      </button>
    </div>
  );
}
