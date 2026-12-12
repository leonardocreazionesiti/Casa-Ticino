import { describe, it, expect, beforeAll } from "vitest";
import { scryptSync, randomBytes } from "node:crypto";

beforeAll(() => {
  process.env.SESSION_SECRET = "segreto-di-test";
  const sale = randomBytes(16).toString("hex");
  process.env.USER1_NAME = "anna";
  process.env.USER1_HASH = `scrypt:${sale}:${scryptSync("passwordcorretta", sale, 64).toString("hex")}`;
});

describe("verificaPassword", () => {
  it("accetta la password corretta", async () => {
    const { verificaPassword } = await import("../lib/auth");
    expect(verificaPassword("passwordcorretta", process.env.USER1_HASH!)).toBe(true);
  });

  it("rifiuta la password sbagliata", async () => {
    const { verificaPassword } = await import("../lib/auth");
    expect(verificaPassword("altra-password", process.env.USER1_HASH!)).toBe(false);
  });
});

describe("cookie di sessione", () => {
  it("crea e verifica un cookie valido", async () => {
    const { creaCookieSessione, verificaCookieSessione } = await import("../lib/sessione");
    const cookie = await creaCookieSessione("anna");
    const utente = await verificaCookieSessione(cookie.valore, ["anna"]);
    expect(utente?.nome).toBe("anna");
  });

  it("rifiuta un cookie manomesso", async () => {
    const { creaCookieSessione, verificaCookieSessione } = await import("../lib/sessione");
    const cookie = await creaCookieSessione("anna");
    const manomesso = cookie.valore.slice(0, -1) + (cookie.valore.endsWith("a") ? "b" : "a");
    expect(await verificaCookieSessione(manomesso, ["anna"])).toBeNull();
  });

  it("rifiuta un cookie vuoto o assente", async () => {
    const { verificaCookieSessione } = await import("../lib/sessione");
    expect(await verificaCookieSessione(undefined, ["anna"])).toBeNull();
  });

  it("rifiuta un utente non più valido", async () => {
    const { creaCookieSessione, verificaCookieSessione } = await import("../lib/sessione");
    const cookie = await creaCookieSessione("anna");
    expect(await verificaCookieSessione(cookie.valore, ["altro-utente"])).toBeNull();
  });
});
