import { Pool } from "pg";

declare global {
  // eslint-disable-next-line no-var
  var _ctPool: Pool | undefined;
}

export function getPool(): Pool {
  if (!global._ctPool) {
    const url = process.env.DATABASE_URL;
    if (!url) throw new Error("DATABASE_URL non impostata");
    global._ctPool = new Pool({ connectionString: url, max: 5 });
  }
  return global._ctPool;
}

export async function query<T = unknown>(text: string, params: unknown[] = []): Promise<T[]> {
  const pool = getPool();
  const res = await pool.query(text, params);
  return res.rows as T[];
}
