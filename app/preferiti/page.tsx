"use client";
import { useEffect, useState } from "react";
import TabBar from "@/components/TabBar";

type Preferito = {
  id: number;
  annuncio_id: number;
  cartella_nome: string | null;
  nota: string | null;
  utente: string;
  titolo: string | null;
  comune: string | null;
  via: string | null;
  totale: number | null;
  locali: number | null;
  mq: number | null;
  attivo: boolean;
};

export default function PaginaPreferiti() {
  const [preferiti, setPreferiti] = useState<Preferito[]>([]);
  const [cartelle, setCartelle] = useState<{ id: number; nome: string }[]>([]);
  const [nuovaCartella, setNuovaCartella] = useState("");

  function ricarica() {
    fetch("/api/preferiti").then((r) => r.json()).then((d) => setPreferiti(d.preferiti ?? []));
    fetch("/api/cartelle").then((r) => r.json()).then((d) => setCartelle(d.cartelle ?? []));
  }

  useEffect(ricarica, []);

  async function creaCartella() {
    if (!nuovaCartella.trim()) return;
    await fetch("/api/cartelle", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ nome: nuovaCartella.trim() }),
    });
    setNuovaCartella("");
    ricarica();
  }

  async function spostaInCartella(annuncioId: number, cartellaId: string) {
    await fetch("/api/preferiti", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ annuncioId, cartellaId: cartellaId || null }),
    });
    ricarica();
  }

  async function rimuovi(annuncioId: number) {
    await fetch(`/api/preferiti?annuncioId=${annuncioId}`, { method: "DELETE" });
    ricarica();
  }

  const gruppi = new Map<string, Preferito[]>();
  for (const p of preferiti) {
    const chiave = p.cartella_nome ?? "Senza cartella";
    gruppi.set(chiave, [...(gruppi.get(chiave) ?? []), p]);
  }

  return (
    <div className="contenitore" style={{ paddingBottom: 70 }}>
      <h1 style={{ fontSize: 20 }}>Preferiti</h1>

      <div className="card" style={{ display: "flex", gap: 8 }}>
        <input className="campo" style={{ marginBottom: 0 }} placeholder="Nuova cartella…" value={nuovaCartella} onChange={(e) => setNuovaCartella(e.target.value)} />
        <button className="pulsante" onClick={creaCartella}>Crea</button>
      </div>

      {preferiti.length === 0 && <p>Nessun preferito salvato.</p>}

      {[...gruppi.entries()].map(([nomeCartella, elementi]) => (
        <div key={nomeCartella}>
          <h3>{nomeCartella}</h3>
          {elementi.map((p) => (
            <div className="card" key={p.id}>
              <div style={{ fontWeight: 700 }}>{p.via ? `${p.via}, ` : ""}{p.comune ?? p.titolo ?? "Annuncio"}</div>
              <div style={{ color: "#555", fontSize: 14 }}>
                {p.locali ? `${p.locali} locali` : ""} {p.mq ? `· ${p.mq} m²` : ""} {p.totale ? `· CHF ${Math.round(p.totale)}.–` : ""}
              </div>
              <div style={{ fontSize: 13, color: "#888" }}>Salvato da {p.utente}</div>
              {!p.attivo && <div style={{ color: "#b35", fontSize: 13 }}>Non più disponibile</div>}
              <div style={{ display: "flex", gap: 8, marginTop: 8 }}>
                <select className="campo" style={{ marginBottom: 0 }} defaultValue={cartelle.find((c) => c.nome === p.cartella_nome)?.id ?? ""} onChange={(e) => spostaInCartella(p.annuncio_id, e.target.value)}>
                  <option value="">Senza cartella</option>
                  {cartelle.map((c) => (
                    <option key={c.id} value={c.id}>{c.nome}</option>
                  ))}
                </select>
                <button className="pulsante pericolo" onClick={() => rimuovi(p.annuncio_id)}>Rimuovi</button>
              </div>
            </div>
          ))}
        </div>
      ))}

      <TabBar />
    </div>
  );
}
