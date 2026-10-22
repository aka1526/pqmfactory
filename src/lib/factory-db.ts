import { mkdirSync } from "node:fs";
import { join } from "node:path";
import { DatabaseSync } from "node:sqlite";

// The plant layout lives in a single-row SQLite table in ./data/factory.db, created on first use.
// Every distinct write is also appended to a bounded history table so past layouts can be restored.
const DATA_DIR = join(process.cwd(), "data");
const DB_PATH = join(DATA_DIR, "factory.db");
const HISTORY_LIMIT = 200;

let db: DatabaseSync | null = null;
let broken = false;

/** Open (and create) the database once; null when storage is unavailable (e.g. read-only hosting). */
function open(): DatabaseSync | null {
  if (broken) return null;
  if (!db) {
    try {
      mkdirSync(DATA_DIR, { recursive: true });
      db = new DatabaseSync(DB_PATH);
      db.exec(
        "create table if not exists layout (" +
          "id integer primary key check (id = 1), " +
          "data text not null, " +
          "updated_at text not null)",
      );
      db.exec(
        "create table if not exists layout_history (" +
          "id integer primary key autoincrement, " +
          "data text not null, " +
          "saved_at text not null)",
      );
    } catch {
      broken = true;
      return null;
    }
  }
  return db;
}

/** The saved layout JSON and when it was written, or null when nothing is stored. */
export function readLayoutRow(): { data: string; updatedAt: string } | null {
  try {
    const row = open()
      ?.prepare("select data, updated_at from layout where id = 1")
      .get() as { data: string; updated_at: string } | undefined;
    return row ? { data: row.data, updatedAt: row.updated_at } : null;
  } catch {
    return null;
  }
}

/** Upsert the layout JSON and append it to the history log; false when the write failed. */
export function writeLayoutRow(data: string): boolean {
  try {
    const d = open();
    if (!d) return false;
    const at = new Date().toISOString();
    d.prepare(
      "insert into layout (id, data, updated_at) values (1, ?, ?) " +
        "on conflict(id) do update set data = excluded.data, updated_at = excluded.updated_at",
    ).run(data, at);
    const last = d
      .prepare("select data from layout_history order by id desc limit 1")
      .get() as { data: string } | undefined;
    if (!last || last.data !== data) {
      d.prepare("insert into layout_history (data, saved_at) values (?, ?)").run(data, at);
      d.prepare(
        "delete from layout_history where id not in " +
          "(select id from layout_history order by id desc limit ?)",
      ).run(HISTORY_LIMIT);
    }
    return true;
  } catch {
    return false;
  }
}

/** Recent history entries, newest first: id, when it was saved and payload size in bytes. */
export function listHistoryRows(
  limit = 50,
): { id: number; savedAt: string; bytes: number }[] {
  try {
    const rows = open()
      ?.prepare(
        "select id, saved_at, length(data) as bytes from layout_history order by id desc limit ?",
      )
      .all(limit) as { id: number; saved_at: string; bytes: number }[];
    return (rows ?? []).map((r) => ({ id: r.id, savedAt: r.saved_at, bytes: r.bytes }));
  } catch {
    return [];
  }
}

/** One history snapshot by id, or null when it is missing. */
export function readHistoryRow(id: number): { data: string; savedAt: string } | null {
  try {
    const row = open()
      ?.prepare("select data, saved_at from layout_history where id = ?")
      .get(id) as { data: string; saved_at: string } | undefined;
    return row ? { data: row.data, savedAt: row.saved_at } : null;
  } catch {
    return null;
  }
}
