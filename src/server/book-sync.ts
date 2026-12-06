/**
 * Server-side shared book + activity log.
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

async function ensureBook(sql: Sql) {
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
      return { ok: false, reason: message };
    }
  },
);

type PushInput = {
  data: unknown;
  version: number;
  actor: string;
  summary: string;
  action: string;
};

export const pushSharedBook = createServerFn({ method: "POST" })
  .validator((input: unknown): PushInput => {
    const o = (input && typeof input === "object" ? input : {}) as Record<string, unknown>;
    return {
      data: o.data ?? {},
      version: typeof o.version === "number" ? o.version : 0,
      actor: typeof o.actor === "string" && o.actor ? o.actor : "us",
      summary: typeof o.summary === "string" && o.summary ? o.summary : "Updated the book",
      action: typeof o.action === "string" && o.action ? o.action : "update",
    };
  })
  .handler(
    async (
      input: PushInput,
    ): Promise<
      | { ok: true; payload: SyncPayload }
      | { ok: false; reason: string; conflict?: SyncPayload }
    > => {
      const { data, version, actor, summary, action } = input;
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
        const json = JSON.stringify(data ?? {});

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
          payload: { data, version: nextVersion, updatedAt: now },
        };
      } catch (err) {
        const message = err instanceof Error ? err.message : "Unknown error";
        return { ok: false, reason: message };
      }
    },
  );

export const fetchActivity = createServerFn({ method: "GET" })
  .validator((input: unknown) => {
    const o = (input && typeof input === "object" ? input : {}) as Record<string, unknown>;
    const limit =
      typeof o.limit === "number" ? Math.min(100, Math.max(1, o.limit)) : 50;
    return { limit };
  })
  .handler(
    async ({
      limit,
    }: {
      limit: number;
    }): Promise<{ ok: true; items: ActivityItem[] } | { ok: false; reason: string }> => {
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
        return { ok: false, reason: message };
      }
    },
  );
