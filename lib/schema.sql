-- Casa Ticino: schema Postgres

CREATE TABLE IF NOT EXISTS distretti (
  id SERIAL PRIMARY KEY,
  nome TEXT NOT NULL UNIQUE
);

CREATE TABLE IF NOT EXISTS comuni (
  id SERIAL PRIMARY KEY,
  npa TEXT NOT NULL,
  nome TEXT NOT NULL,
  distretto_id INTEGER NOT NULL REFERENCES distretti(id),
  UNIQUE (npa, nome)
);

CREATE TABLE IF NOT EXISTS annunci (
  id SERIAL PRIMARY KEY,
  fonte TEXT NOT NULL, -- 'flatfox' | 'homegate' | 'immoscout24' | 'manuale'
  id_esterno TEXT,
  link TEXT,
  titolo TEXT,
  descrizione TEXT,
  affitto_netto NUMERIC,
  spese NUMERIC,
  totale NUMERIC,
  locali NUMERIC,
  mq NUMERIC,
  via TEXT,
  npa TEXT,
  comune TEXT,
  distretto TEXT,
  disponibile_dal TEXT,
  subentro TEXT, -- 'si' | 'no' | 'non_indicato'
  tipo TEXT, -- 'appartamento' | 'casa'
  foto JSONB DEFAULT '[]'::jsonb,
  prima_volta_visto TIMESTAMPTZ NOT NULL DEFAULT now(),
  ultima_volta_visto TIMESTAMPTZ NOT NULL DEFAULT now(),
  attivo BOOLEAN NOT NULL DEFAULT true,
  chiave_doppione TEXT,
  creato_il TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE INDEX IF NOT EXISTS idx_annunci_chiave_doppione ON annunci (chiave_doppione);
CREATE INDEX IF NOT EXISTS idx_annunci_attivo ON annunci (attivo);
CREATE INDEX IF NOT EXISTS idx_annunci_comune ON annunci (comune);
CREATE INDEX IF NOT EXISTS idx_annunci_distretto ON annunci (distretto);
CREATE UNIQUE INDEX IF NOT EXISTS uq_annunci_fonte_esterno ON annunci (fonte, id_esterno) WHERE id_esterno IS NOT NULL;

CREATE TABLE IF NOT EXISTS annunci_link (
  annuncio_id INTEGER NOT NULL REFERENCES annunci(id) ON DELETE CASCADE,
  link TEXT NOT NULL,
  PRIMARY KEY (annuncio_id, link)
);

CREATE TABLE IF NOT EXISTS cartelle (
  id SERIAL PRIMARY KEY,
  nome TEXT NOT NULL UNIQUE,
  creata_il TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS preferiti (
  id SERIAL PRIMARY KEY,
  annuncio_id INTEGER NOT NULL REFERENCES annunci(id) ON DELETE CASCADE,
  cartella_id INTEGER REFERENCES cartelle(id) ON DELETE SET NULL,
  utente TEXT NOT NULL,
  nota TEXT,
  salvato_il TIMESTAMPTZ NOT NULL DEFAULT now(),
  UNIQUE (annuncio_id, utente)
);

CREATE TABLE IF NOT EXISTS stato_fonti (
  fonte TEXT PRIMARY KEY,
  ultimo_aggiornamento TIMESTAMPTZ,
  ultimo_esito TEXT, -- 'ok' | 'errore'
  ultimo_errore TEXT,
  punto_ripresa TEXT
);

CREATE TABLE IF NOT EXISTS tentativi_login (
  utente TEXT PRIMARY KEY,
  tentativi INTEGER NOT NULL DEFAULT 0,
  bloccato_fino TIMESTAMPTZ
);

INSERT INTO stato_fonti (fonte) VALUES ('flatfox'), ('homegate'), ('immoscout24')
ON CONFLICT (fonte) DO NOTHING;
