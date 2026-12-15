"use client";
import { Suspense, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import Logo from "@/components/Logo";

function ModuloLogin() {
  const router = useRouter();
  const parametri = useSearchParams();
  const [nome, setNome] = useState("");
  const [password, setPassword] = useState("");
  const [errore, setErrore] = useState<string | null>(null);
  const [caricando, setCaricando] = useState(false);

  async function invia(e: React.FormEvent) {
    e.preventDefault();
    setErrore(null);
    setCaricando(true);
    try {
      const r = await fetch("/api/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ nome, password }),
      });
      const dati = await r.json();
      if (!r.ok) {
        setErrore(dati.errore ?? "Errore di accesso.");
        return;
      }
      router.push(parametri.get("da") || "/");
    } catch {
      setErrore("Errore di rete. Riprova.");
    } finally {
      setCaricando(false);
    }
  }

  return (
    <form onSubmit={invia}>
      <label className="etichetta">Nome utente</label>
      <input className="campo" value={nome} onChange={(e) => setNome(e.target.value)} autoFocus required />
      <label className="etichetta">Password</label>
      <input className="campo" type="password" value={password} onChange={(e) => setPassword(e.target.value)} required />
      {errore && <p className="errore">{errore}</p>}
      <button className="pulsante" style={{ width: "100%" }} disabled={caricando}>
        {caricando ? "Accesso…" : "Accedi"}
      </button>
    </form>
  );
}

export default function PaginaLogin() {
  return (
    <div className="contenitore" style={{ paddingTop: 60 }}>
      <div style={{ display: "flex", justifyContent: "center", marginBottom: 8 }}>
        <Logo dimensione={56} />
      </div>
      <h1 style={{ textAlign: "center" }}>Casa Ticino</h1>
      <Suspense fallback={null}>
        <ModuloLogin />
      </Suspense>
    </div>
  );
}
