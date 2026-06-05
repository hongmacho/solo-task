import Database from "better-sqlite3";
import { drizzle } from "drizzle-orm/better-sqlite3";
import * as schema from "./schema";
import path from "path";

// Create database file in the project root
const dbPath = path.join(process.cwd(), "solo-task.db");
const sqlite = new Database(dbPath);
sqlite.pragma("journal_mode = WAL");

export const db = drizzle(sqlite, { schema });

// Initialize tables if they don't exist
export function initializeDb() {
  try {
    const checkTasksTable = sqlite
      .prepare("SELECT name FROM sqlite_master WHERE type='table' AND name='tasks'")
      .all();

    if (checkTasksTable.length === 0) {
      sqlite.exec(`
        CREATE TABLE tasks (
          id TEXT PRIMARY KEY,
          title TEXT NOT NULL,
          description TEXT,
          priority TEXT DEFAULT 'medium' NOT NULL CHECK(priority IN ('high', 'medium', 'low')),
          tags TEXT,
          due_date TEXT,
          is_completed INTEGER DEFAULT 0 NOT NULL,
          is_today_focus INTEGER DEFAULT 0 NOT NULL,
          focus_order INTEGER,
          completed_at TEXT,
          created_at TEXT DEFAULT CURRENT_TIMESTAMP NOT NULL,
          updated_at TEXT DEFAULT CURRENT_TIMESTAMP NOT NULL
        );

        CREATE TABLE tags (
          id TEXT PRIMARY KEY,
          name TEXT NOT NULL UNIQUE,
          color TEXT DEFAULT '#6B7280' NOT NULL,
          created_at TEXT DEFAULT CURRENT_TIMESTAMP NOT NULL
        );

        CREATE INDEX IF NOT EXISTS idx_tasks_is_completed ON tasks(is_completed);
        CREATE INDEX IF NOT EXISTS idx_tasks_created_at ON tasks(created_at);
        CREATE INDEX IF NOT EXISTS idx_tasks_priority ON tasks(priority);
      `);
    }
  } catch (error) {
    console.error("Failed to initialize database:", error);
  }
}
