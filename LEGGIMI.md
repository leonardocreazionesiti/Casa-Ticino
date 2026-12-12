# Casa Ticino — come usarlo

L'app è online qui: **https://casa-ticino.vercel.app**

Finché non completi i 2 passaggi qui sotto, l'app è online ma non funziona ancora (manca il database e le password di accesso).

## 1. Collega il database (Postgres gratuito, 2 minuti)

Questo passaggio richiede di accettare delle condizioni, quindi lo fai tu dal pannello:

1. Vai su https://vercel.com/leonardocreazionesiti/casa-ticino/stores
2. Clicca "Create Database" (o "Connect Store") → scegli **Neon** (Postgres) → piano **Free**.
3. Collegalo al progetto `casa-ticino`. Vercel imposta da solo la variabile `DATABASE_URL`.
4. Apri un terminale sul tuo computer, nella cartella del progetto, e lancia:
   ```
   vercel link
   vercel env pull .env.local
   npm run db:migrate
   ```
   Questo crea le tabelle nel database. Va fatto una sola volta.

## 2. Imposta nome utente, password e la casella email degli avvisi

Nella cartella del progetto, in un terminale:
```
node scripts/imposta-segreti.mjs
```
Ti chiede: nome e password per i due utenti, e la casella Gmail dedicata agli avvisi di Homegate/ImmoScout24 (puoi saltarla premendo Invio se non l'hai ancora creata). Salva tutto su Vercel in modo sicuro.

Dopo averlo eseguito, rifai il deploy (basta aprire di nuovo Claude Code e chiedere "rifai il deploy", oppure dal pannello Vercel clicca "Redeploy" sull'ultimo deployment).

## Come creare gli avvisi email

1. Crea una casella Gmail dedicata solo a questo (es. `affitti.ticino.xxx@gmail.com`).
2. Attiva la verifica in due passaggi sull'account Google, poi crea una "Password per le app" (Google Account → Sicurezza → Password per le app): è quella da usare in `imposta-segreti.mjs`, non la password normale.
3. Su Homegate e ImmoScout24, crea una ricerca salvata per il Ticino con i tuoi criteri e attiva "Avvisami per email" / "E-Mail-Alerts", usando l'indirizzo Gmail dedicato.
4. L'app legge automaticamente quella casella una volta al giorno (e quando premi "Aggiorna ora" nella pagina Fonti).

## Come si usa l'app

- **Accedi** con il nome utente e la password che hai scelto.
- **Annunci**: lista con foto, filtri per zona (prima il distretto, poi i comuni), prezzo, locali, m², data di disponibilità, subentro, fonte. Cuoricino per salvare nei preferiti.
- **Preferiti**: organizzati in cartelle condivise tra i due utenti; vedi chi ha salvato cosa.
- **Aggiungi**: incolla il testo di un annuncio (es. da Facebook) o carica uno screenshot: i campi si compilano da soli, controllali e salva.
- **Fonti**: mostra l'ultimo aggiornamento di Flatfox ed email, con eventuali errori. Pulsante "Aggiorna ora" per forzare un aggiornamento immediato.

## Cosa resta da fare

- Collegare il database e impostare le password (passaggi 1 e 2 sopra): finché non lo fai, l'app risponde ma le pagine restano vuote/non accessibili.
- Il dataset dei comuni/distretti ticinesi (`lib/comuni.ts`) è stato scritto a mano e può contenere qualche imprecisione: se un annuncio non viene classificato nel comune giusto, segnalalo e si corregge facilmente in quel file.
- I parametri esatti dell'API pubblica di Flatfox (`lib/flatfox.ts`) sono stati impostati secondo la documentazione nota; se dopo i primi aggiornamenti risultano pochi o nessun annuncio, va controllata la risposta reale dell'API e aggiustato il codice.
- Una volta che le ricerche email di Homegate/ImmoScout24 sono attive, conviene controllare i primi avvisi nella pagina "Fonti" per verificare che i dati vengano letti correttamente.
