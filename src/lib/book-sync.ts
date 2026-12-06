/**
 * Shared book + activity log.
 * Uses Neon when DATABASE_URL is set, otherwise PGLite in the Node process.
 */
import { createServerFn } from "@tanstack/react-start";
import { getSql } from "@/lib/db";

const BOOK_ID = "alifid";

export type ActivityItem = {
  id: string;
  actor: string;
  action: string;
  summary: string;
  createdAt: string;
};

export type SyncPayload = {
  data: unknown;
  version: number;
  updatedAt: string;
};

type Sql = Awaited<ReturnType<typeof getSql>>;

// Create the tables on first use if the deploy-time migration did not run
// (idempotent, so it is safe alongside migrations/0002_shared_book.sql).
let schemaReady: Promise<void> | undefined;

function ensureSchema(sql: Sql): Promise<void> {
  schemaReady ??= (async () => {
    await sql`
      CREATE TABLE IF NOT EXISTS shared_books (
        id TEXT PRIMARY KEY,
        data JSONB NOT NULL DEFAULT '{}'::jsonb,
        version INTEGER NOT NULL DEFAULT 1,
        updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
      )
    `;
    await sql`
      CREATE TABLE IF NOT EXISTS book_activity (
        id TEXT PRIMARY KEY,
        book_id TEXT NOT NULL REFERENCES shared_books(id) ON DELETE CASCADE,
        actor TEXT NOT NULL,
        action TEXT NOT NULL,
        summary TEXT NOT NULL,
        created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
      )
    `;
    await sql`
      CREATE INDEX IF NOT EXISTS book_activity_book_created_idx
      ON book_activity (book_id, created_at DESC)
    `;
  })().catch((err) => {
    schemaReady = undefined;
    throw err;
  });
  return schemaReady;
}

async function ensureBook(sql: Sql) {
  await ensureSchema(sql);
  await sql`
    INSERT INTO shared_books (id, data, version)
    VALUES (${BOOK_ID}, '{}'::jsonb, 1)
    ON CONFLICT (id) DO NOTHING
  `;
}

function toIso(value: unknown): string {
  if (typeof value === "string") return value;
  try {
    return new Date(value as string).toISOString();
  } catch {
    return new Date().toISOString();
  }
}

export const fetchSharedBook = createServerFn({ method: "GET" }).handler(
  async (): Promise<{ ok: true; payload: SyncPayload } | { ok: false; reason: string }> => {
    try {
      const sql = await getSql();
      await ensureBook(sql);
      const rows = await sql<{
        data: unknown;
        version: number;
        updated_at: string;
      }>`
        SELECT data, version, updated_at
        FROM shared_books
        WHERE id = ${BOOK_ID}
      `;
      const row = rows[0];
      if (!row) {
        return {
          ok: true,
          payload: { data: {}, version: 1, updatedAt: new Date().toISOString() },
        };
      }
      return {
        ok: true,
        payload: {
          data: row.data ?? {},
          version: Number(row.version) || 1,
          updatedAt: toIso(row.updated_at),
        },
      };
    } catch (err) {
      const message = err instanceof Error ? err.message : "Unknown error";
      console.error("[book-sync] failed:", err);
      return { ok: false, reason: message };
    }
  },
);

export const pushSharedBook = createServerFn({ method: "POST" }).handler(
  async ({
    data,
  }: {
    data: {
      data: unknown;
      version: number;
      actor: string;
      summary: string;
      action: string;
    };
  }): Promise<
    | { ok: true; payload: SyncPayload }
    | { ok: false; reason: string; conflict?: SyncPayload }
  > => {
    const payload = data ?? {
      data: {},
      version: 0,
      actor: "us",
      summary: "Updated the book",
      action: "update",
    };
    const {
      data: bookData,
      version = 0,
      actor = "us",
      summary = "Updated the book",
      action = "update",
    } = payload;
    try {
      const sql = await getSql();
      await ensureBook(sql);

      const current = await sql<{ version: number; data: unknown; updated_at: string }>`
        SELECT version, data, updated_at FROM shared_books WHERE id = ${BOOK_ID}
      `;
      const cur = current[0];
      const remoteVersion = cur ? Number(cur.version) || 1 : 1;

      if (version > 0 && remoteVersion > version) {
        return {
          ok: false,
          reason: "conflict",
          conflict: {
            data: cur?.data ?? {},
            version: remoteVersion,
            updatedAt: toIso(cur?.updated_at),
          },
        };
      }

      const nextVersion = remoteVersion + 1;
      const now = new Date().toISOString();
      const json = JSON.stringify(bookData ?? {});

      await sql`
        UPDATE shared_books
        SET data = ${json}::jsonb,
            version = ${nextVersion},
            updated_at = ${now}::timestamptz
        WHERE id = ${BOOK_ID}
      `;

      const activityId = crypto.randomUUID();
      await sql`
        INSERT INTO book_activity (id, book_id, actor, action, summary, created_at)
        VALUES (
          ${activityId},
          ${BOOK_ID},
          ${actor},
          ${action},
          ${summary},
          ${now}::timestamptz
        )
      `;

      await sql`
        DELETE FROM book_activity
        WHERE book_id = ${BOOK_ID}
          AND id NOT IN (
            SELECT id FROM book_activity
            WHERE book_id = ${BOOK_ID}
            ORDER BY created_at DESC
            LIMIT 200
          )
      `;

      return {
        ok: true,
        payload: { data: bookData, version: nextVersion, updatedAt: now },
      };
    } catch (err) {
      const message = err instanceof Error ? err.message : "Unknown error";
      console.error("[book-sync] failed:", err);
      return { ok: false, reason: message };
    }
  },
);

export const fetchActivity = createServerFn({ method: "GET" }).handler(
  async ({
    data,
  }: {
    data?: { limit?: number };
  }): Promise<{ ok: true; items: ActivityItem[] } | { ok: false; reason: string }> => {
    const limit = Math.min(100, Math.max(1, data?.limit ?? 50));
    try {
      const sql = await getSql();
      await ensureBook(sql);
      const rows = await sql<{
        id: string;
        actor: string;
        action: string;
        summary: string;
        created_at: string;
      }>`
        SELECT id, actor, action, summary, created_at
        FROM book_activity
        WHERE book_id = ${BOOK_ID}
        ORDER BY created_at DESC
        LIMIT ${limit}
      `;
      return {
        ok: true,
        items: rows.map((r) => ({
          id: r.id,
          actor: r.actor,
          action: r.action,
          summary: r.summary,
          createdAt: toIso(r.created_at),
        })),
      };
    } catch (err) {
      const message = err instanceof Error ? err.message : "Unknown error";
      console.error("[book-sync] failed:", err);
      return { ok: false, reason: message };
    }
  },
);
