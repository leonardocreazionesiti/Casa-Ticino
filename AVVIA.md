# Come avviarlo (dal computer)
Serve Node.js, un account Vercel e Claude Code.

1. Estrai lo zip e apri il terminale nella cartella `casa-ticino`.
2. `npm install -g vercel` poi `vercel login`
3. `claude --permission-mode auto` (la prima volta conferma che ti fidi della cartella).
4. Scrivi: `Leggi CLAUDE.md e costruisci e pubblica il progetto.`
5. Quando il progetto Vercel è collegato, in un secondo terminale: `node scripts/imposta-segreti.mjs`

La modalità auto riduce molto le richieste, ma può ancora fermarsi su azioni delicate.
