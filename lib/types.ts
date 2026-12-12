export type Annuncio = {
  id: number;
  fonte: "flatfox" | "homegate" | "immoscout24" | "manuale";
  id_esterno: string | null;
  link: string | null;
  titolo: string | null;
  descrizione: string | null;
  affitto_netto: number | null;
  spese: number | null;
  totale: number | null;
  locali: number | null;
  mq: number | null;
  via: string | null;
  npa: string | null;
  comune: string | null;
  distretto: string | null;
  disponibile_dal: string | null;
  subentro: "si" | "no" | "non_indicato" | null;
  tipo: "appartamento" | "casa" | null;
  foto: string[];
  prima_volta_visto: string;
  ultima_volta_visto: string;
  attivo: boolean;
};

export type BozzaAnnuncio = Partial<
  Pick<
    Annuncio,
    | "titolo"
    | "descrizione"
    | "affitto_netto"
    | "spese"
    | "totale"
    | "locali"
    | "mq"
    | "via"
    | "npa"
    | "comune"
    | "distretto"
    | "disponibile_dal"
    | "subentro"
    | "tipo"
    | "link"
    | "foto"
  >
>;
