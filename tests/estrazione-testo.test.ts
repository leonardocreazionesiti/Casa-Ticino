import { describe, it, expect } from "vitest";
import { estraiDaTesto } from "../lib/estrazione-testo";

describe("estraiDaTesto", () => {
  it("riconosce prezzo, locali, m² e comune da un annuncio tipico", () => {
    const testo = `Bellissimo appartamento in Via Nassa 5, Lugano\n3.5 locali, 80 m²\nCHF 1'800.-\nDisponibile dal 01.03.2026`;
    const bozza = estraiDaTesto(testo);
    expect(bozza.totale).toBe(1800);
    expect(bozza.locali).toBe(3.5);
    expect(bozza.mq).toBe(80);
    expect(bozza.comune).toBe("Lugano");
    expect(bozza.tipo).toBe("appartamento");
  });

  it("riconosce una casa", () => {
    const bozza = estraiDaTesto("Splendida casa con giardino a Mendrisio");
    expect(bozza.tipo).toBe("casa");
    expect(bozza.comune).toBe("Mendrisio");
  });
});
