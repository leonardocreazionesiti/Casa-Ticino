import { describe, it, expect } from "vitest";
import { chiaveDoppione } from "../lib/dedupe";

describe("chiaveDoppione", () => {
  it("genera la stessa chiave per lo stesso annuncio su fonti diverse", () => {
    const a = chiaveDoppione({ via: "Via Nassa 5", comune: "Lugano", locali: 3, mq: 80, totale: 1800 });
    const b = chiaveDoppione({ via: "via nassa 5", comune: "LUGANO", locali: 3, mq: 80, totale: 1800 });
    expect(a).toBe(b);
  });

  it("genera chiavi diverse per annunci diversi", () => {
    const a = chiaveDoppione({ via: "Via Nassa 5", comune: "Lugano", locali: 3, mq: 80, totale: 1800 });
    const b = chiaveDoppione({ via: "Via Pretorio 10", comune: "Lugano", locali: 3, mq: 80, totale: 1800 });
    expect(a).not.toBe(b);
  });
});
