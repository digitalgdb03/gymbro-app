/**
 * Migraciones de la base de datos. Cada elemento sube `PRAGMA user_version` en 1.
 * Nunca modificar una migración ya publicada: agregar una nueva al final.
 */
export const MIGRATIONS: string[] = [
  // v1: modelo inicial (docs/PLAN.md, "Modelo de datos")
  `
  CREATE TABLE settings (
    key TEXT PRIMARY KEY NOT NULL,
    value TEXT NOT NULL
  );

  CREATE TABLE muscle_groups (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    name TEXT NOT NULL,
    sort INTEGER NOT NULL DEFAULT 0
  );

  CREATE TABLE exercises (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    name TEXT NOT NULL,
    muscle_group_id INTEGER REFERENCES muscle_groups(id) ON DELETE SET NULL,
    increment REAL,
    notes TEXT,
    archived INTEGER NOT NULL DEFAULT 0
  );

  CREATE TABLE plan_day_groups (
    weekday INTEGER NOT NULL CHECK (weekday BETWEEN 1 AND 7),
    muscle_group_id INTEGER NOT NULL REFERENCES muscle_groups(id) ON DELETE CASCADE,
    PRIMARY KEY (weekday, muscle_group_id)
  );

  CREATE TABLE plan_day_exercises (
    weekday INTEGER NOT NULL CHECK (weekday BETWEEN 1 AND 7),
    exercise_id INTEGER NOT NULL REFERENCES exercises(id) ON DELETE CASCADE,
    sort INTEGER NOT NULL DEFAULT 0,
    hidden INTEGER NOT NULL DEFAULT 0,
    PRIMARY KEY (weekday, exercise_id)
  );

  CREATE TABLE sessions (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    date TEXT NOT NULL,
    weekday INTEGER NOT NULL CHECK (weekday BETWEEN 1 AND 7),
    notes TEXT,
    source TEXT NOT NULL DEFAULT 'app' CHECK (source IN ('app', 'import'))
  );

  CREATE TABLE session_entries (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    session_id INTEGER NOT NULL REFERENCES sessions(id) ON DELETE CASCADE,
    exercise_id INTEGER NOT NULL REFERENCES exercises(id) ON DELETE CASCADE,
    weight REAL,
    note TEXT,
    sort INTEGER NOT NULL DEFAULT 0
  );

  CREATE INDEX idx_sessions_date ON sessions(date);
  CREATE INDEX idx_sessions_weekday ON sessions(weekday);
  CREATE INDEX idx_entries_session ON session_entries(session_id);
  CREATE INDEX idx_entries_exercise ON session_entries(exercise_id);
  `,

  // v2: series por máquina (peso + repeticiones) y máquinas sugeridas por día que no se pierden
  // al quitar una máquina de una sesión. session_entries.weight sigue siendo el peso que cuenta
  // (el de la última serie con peso).
  `
  CREATE TABLE session_sets (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    entry_id INTEGER NOT NULL REFERENCES session_entries(id) ON DELETE CASCADE,
    sort INTEGER NOT NULL DEFAULT 0,
    weight REAL,
    reps INTEGER
  );
  CREATE INDEX idx_sets_entry ON session_sets(entry_id);

  UPDATE plan_day_exercises SET hidden = 0;
  INSERT OR IGNORE INTO plan_day_exercises (weekday, exercise_id, sort, hidden)
    SELECT DISTINCT s.weekday, se.exercise_id, 0, 0
      FROM session_entries se JOIN sessions s ON s.id = se.session_id;
  `,
];

export const SCHEMA_VERSION = MIGRATIONS.length;
