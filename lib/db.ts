import { readFileSync } from "node:fs";
import path from "node:path";
import { Pool } from "pg";

declare global {
  // eslint-disable-next-line no-var
  var _ctPool: Pool | undefined;
  // eslint-disable-next-line no-var
  var _ctSchemaPronto: Promise<void> | undefined;
}

export function getPool(): Pool {
  if (!global._ctPool) {
    const url = process.env.DATABASE_URL;
    if (!url) throw new Error("DATABASE_URL non impostata");
    global._ctPool = new Pool({ connectionString: url, max: 5 });
  }
  return global._ctPool;
}

// Applica lib/schema.sql (idempotente: CREATE TABLE IF NOT EXISTS) una sola
// volta per istanza del server, così non serve una migrazione manuale.
function assicuraSchema(): Promise<void> {
  if (!global._ctSchemaPronto) {
    global._ctSchemaPronto = (async () => {
      const sql = readFileSync(path.join(process.cwd(), "lib/schema.sql"), "utf8");
      await getPool().query(sql);
    })().catch((e) => {
      global._ctSchemaPronto = undefined;
      throw e;
    });
  }
  return global._ctSchemaPronto;
}

export async function query<T = unknown>(text: string, params: unknown[] = []): Promise<T[]> {
  await assicuraSchema();
  const res = await getPool().query(text, params);
  return res.rows as T[];
}
