// Chiede i segreti senza mostrarli e li salva su Vercel (produzione).
import { randomBytes, scryptSync } from "node:crypto";
import { spawnSync } from "node:child_process";
import readline from "node:readline";
import { Writable } from "node:stream";

let nascosto = false;
const uscita = new Writable({
  write(c, _e, cb) { if (!nascosto) process.stdout.write(c); cb(); },
});
const rl = readline.createInterface({ input: process.stdin, output: uscita, terminal: true });
const chiedi = (testo, segreto = false) =>
  new Promise((ok) => {
    nascosto = false;
    rl.question(testo, (v) => {
      nascosto = false;
      if (segreto) process.stdout.write("\n");
      ok(v.trim());
    });
    nascosto = segreto;
  });

function salva(nome, valore) {
  const r = spawnSync("npx", ["vercel", "env", "add", nome, "production", "--sensitive", "--force"], {
    input: valore,
    stdio: ["pipe", "inherit", "inherit"],
    shell: process.platform === "win32",
  });
  if (r.status !== 0) {
    console.error(`Errore nel salvare ${nome}. Hai fatto "vercel login" e "vercel link"?`);
    process.exit(1);
  }
}

const valori = {};
for (const n of [1, 2]) {
  valori[`USER${n}_NAME`] = await chiedi(`Nome utente ${n}: `);
  let p = "";
  while (p.length < 10) p = await chiedi(`Password utente ${n} (minimo 10 caratteri): `, true);
  const sale = randomBytes(16).toString("hex");
  valori[`USER${n}_HASH`] = `scrypt:${sale}:${scryptSync(p, sale, 64).toString("hex")}`;
}
valori.IMAP_USER = await chiedi("Gmail dedicata agli avvisi (invio per saltare): ");
valori.IMAP_APP_PASSWORD = (await chiedi("Password per le app di Gmail (invio per saltare): ", true)).replace(/\s/g, "");
valori.SESSION_SECRET = randomBytes(32).toString("hex");
valori.CRON_SECRET = randomBytes(32).toString("hex");
rl.close();

for (const [nome, valore] of Object.entries(valori)) if (valore) salva(nome, valore);
console.log("Fatto. Chiedi a Claude Code di rifare il deploy.");
