# Decisioni tecniche

Registro delle scelte prese in autonomia durante la costruzione, come richiesto da CLAUDE.md.

- **Stack**: Next.js 15 (App Router, TypeScript), Postgres via Neon (Marketplace Vercel, piano free), deploy su Vercel Hobby.
- **Sessione**: cookie firmato con HMAC-SHA256 via Web Crypto API (non `node:crypto`), perché il middleware di Next.js gira su Edge runtime e non supporta i moduli `node:*` completi. La verifica delle password (scrypt) resta invece in `lib/auth.ts`, usato solo dalla route `/api/login` che gira in runtime Node.
- **Blocco tentativi**: 5 tentativi falliti → blocco di 15 minuti per quell'utente, salvato in tabella `tentativi_login`.
- **Deduplicazione**: chiave = via + comune + locali + m² + totale (normalizzati: minuscolo, senza accenti, numeri arrotondati). Più semplice e prevedibile di un matching fuzzy; unisce annunci identici tra fonti diverse mantenendo tutti i link in `annunci_link`.
- **Flatfox**: importazione a blocchi di 3 pagine da 50 risultati per chiamata, con ripresa salvata in `stato_fonti.punto_ripresa`, per restare nei limiti di tempo delle funzioni Hobby. Filtra per regione "ticino" e tipo appartamento/casa in affitto.
- **Comuni/distretti**: dataset scritto a mano nel codice (`lib/comuni.ts`), perché l'host dell'elenco ufficiale UST/BFS non è raggiungibile dalla rete di questo ambiente di sviluppo. **Da verificare e correggere** con l'elenco ufficiale (alcuni NPA, soprattutto nel Luganese e nel Mendrisiotto, potrebbero avere imprecisioni) prima di affidarsi completamente ai filtri per zona.
- **Email Homegate/ImmoScout24**: letture via IMAP (ImapFlow) sugli ultimi 14 giorni della casella indicata, parsing con espressioni regolari sul testo semplice del messaggio. Niente scraping dei siti, come richiesto.
- **OCR screenshot**: tesseract.js lato client (nel browser dell'utente), lingue ita+eng+deu+fra, per restare a costo zero.
- **Costo zero**: nessuna dipendenza a pagamento. `imapflow`/`mailparser` hanno alcune vulnerabilità note (soprattutto in `nodemailer`, usato solo per l'invio che qui non serve, e in tool di sviluppo come `vitest`/`vite`, non esposti in produzione): da monitorare con `npm audit` nei prossimi aggiornamenti.
- **Foto degli annunci inseriti a mano**: caricate su Vercel Blob (piano gratuito) tramite `/api/upload` e salvate come URL in `annunci.foto`, come per le altre fonti. Le foto di Flatfox ed email restano invece link diretti alla fonte originale, come richiesto ("foto: solo URL"): per quelle non si scarica né si ri-ospita nulla. Il Blob store va collegato al progetto dal pannello Vercel (stesso passaggio di Neon: vedi LEGGIMI.md), perché anche la creazione di storage è fuori dal permesso del token usato da questa sessione.
  - Lo store creato è **privato** e usa l'autenticazione **OIDC** di Vercel (niente `BLOB_READ_WRITE_TOKEN` statico): `lib/foto.ts` e `app/api/foto/route.ts` fanno da proxy autenticato per mostrare le foto solo a chi ha già fatto login, esattamente come il resto dell'app.
  - Il nome delle variabili d'ambiente create da Vercel per lo store ha un prefisso personalizzato (`CASA_TICINO_STORE_ID` invece di `BLOB_STORE_ID`): il codice legge entrambi i nomi, nell'ordine, per restare compatibile.
- **Migrazione del database**: invece di richiedere un comando manuale, `lib/db.ts` applica `lib/schema.sql` da solo (una volta per istanza del server) alla prima query. Lo schema usa solo `CREATE TABLE IF NOT EXISTS`/`ON CONFLICT DO NOTHING`, quindi è sicuro rieseguirlo. `scripts/migrate.mjs` resta disponibile per un'applicazione manuale in caso di bisogno, ma non è più un passo obbligatorio.
- **Accesso libero temporaneo**: su richiesta esplicita dell'utente (2026-12-15), il controllo di sessione è temporaneamente disattivato (`LOGIN_DISATTIVATO = true` in `middleware.ts`) perché non aveva ancora impostato nome utente e password. L'app è quindi raggiungibile da chiunque abbia il link, pur restando "noindex". Da rimettere a `false` appena l'utente esegue `node scripts/imposta-segreti.mjs`.
- **Cron**: un'unica chiamata giornaliera (limite piano Hobby) a `/api/cron/aggiorna`, protetta da `CRON_SECRET`. Il pulsante "Aggiorna ora" in `/stato` chiama invece `/api/aggiorna` (protetto dalla sessione, come tutte le pagine).

## Cose lasciate da fare (vedi anche LEGGIMI.md)
- Verificare il dataset comuni/distretti con l'elenco ufficiale UST/BFS.
- Verificare i parametri reali dell'API pubblica Flatfox (nomi campi, paginazione) contro una risposta vera, e aggiustare `lib/flatfox.ts` di conseguenza se necessario.
- Creare gli avvisi email su Homegate/ImmoScout24 verso la casella Gmail dedicata (vedi LEGGIMI.md).
- Collegare il database Postgres (Neon) al progetto Vercel dal pannello (richiede accettazione di condizioni del Marketplace: non automatizzabile da qui).
