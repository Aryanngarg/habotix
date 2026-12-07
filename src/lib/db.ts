import Database from "better-sqlite3";
import path from "path";

export type EventType = "Meeting" | "Hackathon" | "Conference";
export type EventStatus = "Upcoming" | "Completed";
export type SkillLevel = "Beginner" | "Intermediate" | "Advanced";

export interface Person {
  id: number;
  name: string;
  context: string | null;
  company: string | null;
  last_met: string | null;
  notes: string | null;
}

export type CreatePersonInput = {
  name: string;
  context?: string | null;
  company?: string | null;
  last_met?: string | null;
  notes?: string | null;
};

export type UpdatePersonInput = Partial<CreatePersonInput>;

export interface EventMeeting {
  id: number;
  title: string;
  type: EventType;
  event_date: string;
  status: EventStatus;
  person_id: number | null;
  project_topic: string | null;
  notes: string | null;
}

export type CreateEventInput = {
  title: string;
  type: EventType;
  event_date: string;
  status?: EventStatus;
  person_id?: number | null;
  project_topic?: string | null;
  notes?: string | null;
};

export type UpdateEventInput = Partial<CreateEventInput>;

export interface HealthLog {
  id: number;
  log_date: string;
  calories: number;
  target_calories: number;
  supplements: string | null;
  water_ml: number;
  notes: string | null;
}

export type CreateHealthLogInput = {
  log_date?: string;
  calories?: number;
  target_calories?: number;
  supplements?: string | null;
  water_ml?: number;
  notes?: string | null;
};

export type UpdateHealthLogInput = Partial<CreateHealthLogInput>;

export interface Habit {
  id: number;
  habit_name: string;
  log_date: string;
  completed: boolean;
}

export type CreateHabitInput = {
  habit_name: string;
  log_date?: string;
  completed?: boolean;
};

export type UpdateHabitInput = Partial<CreateHabitInput>;

export interface Skill {
  id: number;
  skill_name: string;
  category: string | null;
  level: SkillLevel;
}

export type CreateSkillInput = {
  skill_name: string;
  category?: string | null;
  level?: SkillLevel;
};

export type UpdateSkillInput = Partial<CreateSkillInput>;

export interface Learning {
  id: number;
  title: string;
  category: string | null;
  takeaway: string | null;
  skill_id: number | null;
  event_id: number | null;
  created_at: string;
}

export type CreateLearningInput = {
  title: string;
  category?: string | null;
  takeaway?: string | null;
  skill_id?: number | null;
  event_id?: number | null;
};

export type UpdateLearningInput = Partial<CreateLearningInput>;

const DB_PATH = path.resolve(process.cwd(), "life_os.db");

declare global {
  // eslint-disable-next-line no-var
  var __lifeOsDb: Database.Database | undefined;
}

interface Migration {
  version: number;
  name: string;
  run: (db: Database.Database) => void;
}

const MIGRATIONS: Migration[] = [
  {
    version: 1,
    name: "initial_schema",
    run: (db) => {
      db.exec(`
        CREATE TABLE IF NOT EXISTS people (
          id INTEGER PRIMARY KEY AUTOINCREMENT,
          name TEXT NOT NULL,
          context TEXT,
          company TEXT,
          last_met DATE,
          notes TEXT
        );

        CREATE TABLE IF NOT EXISTS events_meetings (
          id INTEGER PRIMARY KEY AUTOINCREMENT,
          title TEXT NOT NULL,
          type TEXT CHECK (type IN ('Meeting', 'Hackathon', 'Conference')),
          event_date DATETIME NOT NULL,
          status TEXT DEFAULT 'Upcoming' CHECK (status IN ('Upcoming', 'Completed')),
          person_id INTEGER REFERENCES people(id) ON DELETE SET NULL,
          project_topic TEXT,
          notes TEXT
        );

        CREATE TABLE IF NOT EXISTS health_logs (
          id INTEGER PRIMARY KEY AUTOINCREMENT,
          log_date DATE DEFAULT CURRENT_DATE,
          calories INTEGER DEFAULT 0,
          target_calories INTEGER DEFAULT 2000,
          supplements TEXT,
          water_ml INTEGER DEFAULT 0,
          notes TEXT
        );

        CREATE TABLE IF NOT EXISTS habits (
          id INTEGER PRIMARY KEY AUTOINCREMENT,
          habit_name TEXT NOT NULL,
          log_date DATE DEFAULT CURRENT_DATE,
          completed BOOLEAN DEFAULT 0
        );

        CREATE TABLE IF NOT EXISTS skills (
          id INTEGER PRIMARY KEY AUTOINCREMENT,
          skill_name TEXT NOT NULL,
          category TEXT,
          level TEXT DEFAULT 'Intermediate' CHECK (level IN ('Beginner', 'Intermediate', 'Advanced'))
        );

        CREATE TABLE IF NOT EXISTS learnings (
          id INTEGER PRIMARY KEY AUTOINCREMENT,
          title TEXT NOT NULL,
          category TEXT,
          takeaway TEXT,
          skill_id INTEGER REFERENCES skills(id) ON DELETE SET NULL,
          event_id INTEGER REFERENCES events_meetings(id) ON DELETE SET NULL,
          created_at DATETIME DEFAULT CURRENT_TIMESTAMP
        );

        CREATE INDEX IF NOT EXISTS idx_events_date ON events_meetings(event_date);
        CREATE INDEX IF NOT EXISTS idx_health_date ON health_logs(log_date);
        CREATE INDEX IF NOT EXISTS idx_habits_date ON habits(log_date);
        CREATE INDEX IF NOT EXISTS idx_learnings_created ON learnings(created_at);
      `);
    },
  },
  {
    version: 2,
    name: "seed_initial_data",
    run: (db) => {
      const existingPeople = db
        .prepare("SELECT COUNT(*) AS count FROM people")
        .get() as { count: number };
      if (existingPeople.count > 0) return;

      const insertPerson = db.prepare(`
        INSERT INTO people (name, context, company, last_met, notes)
        VALUES (@name, @context, @company, @last_met, @notes)
      `);

      const mayaId = Number(
        insertPerson.run({
          name: "Maya Chen",
          context: "AI Infra & Co-builder",
          company: "VectorGrid Labs",
          last_met: "2026-12-05",
          notes: "Teaming up for AI Agents Winter Sprint; owns RAG evaluation harness.",
        }).lastInsertRowid
      );

      const elenaId = Number(
        insertPerson.run({
          name: "Elena Rostova",
          context: "Staff ML Engineer & Mentor",
          company: "Modal Compute",
          last_met: "2026-12-04",
          notes: "Advising on async worker queues and GPU batching benchmarks.",
        }).lastInsertRowid
      );

      const marcusId = Number(
        insertPerson.run({
          name: "Marcus Vance",
          context: "Seed Investor & Founder",
          company: "Northstar Ventures",
          last_met: "2026-11-28",
          notes: "Follow up on seed narrative and local-first Second Brain demo.",
        }).lastInsertRowid
      );

      const insertEvent = db.prepare(`
        INSERT INTO events_meetings (title, type, event_date, status, person_id, project_topic, notes)
        VALUES (@title, @type, @event_date, @status, @person_id, @project_topic, @notes)
      `);

      const sprintEventId = Number(
        insertEvent.run({
          title: "AI Agents Winter Sprint",
          type: "Hackathon",
          event_date: "2026-12-12 09:30:00",
          status: "Upcoming",
          person_id: mayaId,
          project_topic: "Multi-agent RAG Pipelines & Tool Use",
          notes: "Prepare pitch deck and live SQLite tool-calling demo.",
        }).lastInsertRowid
      );

      const syncEventId = Number(
        insertEvent.run({
          title: "Distributed Systems Architecture Sync",
          type: "Meeting",
          event_date: "2026-12-06 16:00:00",
          status: "Upcoming",
          person_id: elenaId,
          project_topic: "Async Worker Queues & Idempotency",
          notes: "Walk through retry backoff and backpressure metrics.",
        }).lastInsertRowid
      );

      const coffeeEventId = Number(
        insertEvent.run({
          title: "Founders Coffee & Pitch Review",
          type: "Meeting",
          event_date: "2026-11-28 11:00:00",
          status: "Completed",
          person_id: marcusId,
          project_topic: "Seed Deck Narrative & Early Traction",
          notes: "Tighten opening problem slide and highlight retention cadence.",
        }).lastInsertRowid
      );

      const insertHealth = db.prepare(`
        INSERT INTO health_logs (log_date, calories, target_calories, supplements, water_ml, notes)
        VALUES (@log_date, @calories, @target_calories, @supplements, @water_ml, @notes)
      `);

      insertHealth.run({
        log_date: "2026-12-07",
        calories: 1840,
        target_calories: 2000,
        supplements: "Creatine 5g, Omega 3, Vitamin D3",
        water_ml: 2500,
        notes:
          "Cooked moong dal chilla + 150g paneer (465 kcal, 38.4g P) and grilled chicken breast + cooked brown rice (560 kcal, 52.0g P).",
      });

      insertHealth.run({
        log_date: "2026-12-06",
        calories: 1960,
        target_calories: 2000,
        supplements: "Creatine 5g, Magnesium Glycinate",
        water_ml: 2750,
        notes:
          "Boiled rajma + cooked quinoa bowl (520 kcal, 24.5g P) and whey isolate + curd (345 kcal, 36.8g P).",
      });

      insertHealth.run({
        log_date: "2026-12-05",
        calories: 2040,
        target_calories: 2000,
        supplements: "Creatine 5g, Omega 3, Vitamin D3",
        water_ml: 3000,
        notes:
          "Cooked soya chunks bhurji (50g dry weight boiled) + 2 multigrain rotis + grilled fish dinner.",
      });

      const insertHabit = db.prepare(`
        INSERT INTO habits (habit_name, log_date, completed)
        VALUES (@habit_name, @log_date, @completed)
      `);

      insertHabit.run({
        habit_name: "Morning Deep Work Block (90m)",
        log_date: "2026-12-07",
        completed: 1,
      });
      insertHabit.run({
        habit_name: "Strength & Zone 2 Training (45m)",
        log_date: "2026-12-07",
        completed: 1,
      });
      insertHabit.run({
        habit_name: "Read 20 mins Technical Literature",
        log_date: "2026-12-07",
        completed: 0,
      });

      const insertSkill = db.prepare(`
        INSERT INTO skills (skill_name, category, level)
        VALUES (@skill_name, @category, @level)
      `);

      const raftSkillId = Number(
        insertSkill.run({
          skill_name: "Distributed Consensus & Raft",
          category: "Systems",
          level: "Intermediate",
        }).lastInsertRowid
      );

      const ragSkillId = Number(
        insertSkill.run({
          skill_name: "Multi-Agent RAG Evaluation",
          category: "AI Engineering",
          level: "Advanced",
        }).lastInsertRowid
      );

      const sqliteSkillId = Number(
        insertSkill.run({
          skill_name: "SQLite FTS5 & Local Indexing",
          category: "Databases",
          level: "Advanced",
        }).lastInsertRowid
      );

      const insertLearning = db.prepare(`
        INSERT INTO learnings (title, category, takeaway, skill_id, event_id)
        VALUES (@title, @category, @takeaway, @skill_id, @event_id)
      `);

      insertLearning.run({
        title: "Deterministic Tool-Use Guardrails for Agents",
        category: "AI Engineering",
        takeaway:
          "Validate tool parameters with strict Zod schemas before mutating local SQLite state and surface structured retry hints.",
        skill_id: ragSkillId,
        event_id: sprintEventId,
      });

      insertLearning.run({
        title: "Idempotent Worker Queues Under Backpressure",
        category: "Systems",
        takeaway:
          "Attach monotonic lease tokens and bounded exponential jitter so retried jobs never double-commit side effects.",
        skill_id: raftSkillId,
        event_id: syncEventId,
      });

      insertLearning.run({
        title: "WAL Mode & Prepared Statements in better-sqlite3",
        category: "Databases",
        takeaway:
          "Enabling PRAGMA journal_mode = WAL and reusing prepared statements gives sub-millisecond local reads in Next.js server routes.",
        skill_id: sqliteSkillId,
        event_id: coffeeEventId,
      });
    },
  },
];

function runMigrations(db: Database.Database): void {
  db.exec(`
    CREATE TABLE IF NOT EXISTS schema_migrations (
      version INTEGER PRIMARY KEY,
      name TEXT NOT NULL,
      applied_at DATETIME DEFAULT CURRENT_TIMESTAMP
    );
  `);

  const appliedRows = db
    .prepare("SELECT version FROM schema_migrations")
    .all() as { version: number }[];
  const applied = new Set(appliedRows.map((row) => row.version));

  const recordMigration = db.prepare(
    "INSERT INTO schema_migrations (version, name) VALUES (?, ?)"
  );

  for (const migration of MIGRATIONS) {
    if (applied.has(migration.version)) continue;

    const apply = db.transaction(() => {
      migration.run(db);
      recordMigration.run(migration.version, migration.name);
    });
    apply();
  }
}

/**
 * Returns the singleton better-sqlite3 database connection for ./life_os.db,
 * ensuring WAL mode, foreign key enforcement, and schema migrations are applied.
 */
export function getDb(): Database.Database {
  if (!globalThis.__lifeOsDb) {
    const db = new Database(DB_PATH);
    db.pragma("journal_mode = WAL");
    db.pragma("foreign_keys = ON");
    runMigrations(db);
    globalThis.__lifeOsDb = db;
  }
  return globalThis.__lifeOsDb;
}

/**
 * Generic repository factory to keep CRUD query helpers consistent and free of duplication.
 */
function createCrudRepository<
  Row extends { id: number },
  CreateInput extends Record<string, unknown>,
  UpdateInput extends Record<string, unknown>,
  RawRow extends Record<string, unknown> = Row
>(config: {
  table: string;
  orderBy: string;
  allowedColumns: readonly (keyof CreateInput & string)[];
  mapRow?: (raw: RawRow) => Row;
  serializeInput?: (input: Record<string, unknown>) => Record<string, unknown>;
}) {
  const mapRow = config.mapRow ?? ((raw: RawRow) => raw as unknown as Row);
  const serializeInput =
    config.serializeInput ?? ((input: Record<string, unknown>) => input);

  const list = (): Row[] => {
    const db = getDb();
    const rows = db
      .prepare(`SELECT * FROM ${config.table} ORDER BY ${config.orderBy}`)
      .all() as RawRow[];
    return rows.map(mapRow);
  };

  const getById = (id: number): Row | null => {
    const db = getDb();
    const row = db
      .prepare(`SELECT * FROM ${config.table} WHERE id = ?`)
      .get(id) as RawRow | undefined;
    return row ? mapRow(row) : null;
  };

  const create = (input: CreateInput): Row => {
    const db = getDb();
    const serialized = serializeInput(input);
    const cols = config.allowedColumns.filter(
      (col) => serialized[col] !== undefined
    );

    if (cols.length === 0) {
      const info = db
        .prepare(`INSERT INTO ${config.table} DEFAULT VALUES`)
        .run();
      return getById(Number(info.lastInsertRowid))!;
    }

    const placeholders = cols.map((col) => `@${col}`).join(", ");
    const params: Record<string, unknown> = {};
    for (const col of cols) {
      params[col] = serialized[col];
    }

    const info = db
      .prepare(
        `INSERT INTO ${config.table} (${cols.join(", ")}) VALUES (${placeholders})`
      )
      .run(params);

    return getById(Number(info.lastInsertRowid))!;
  };

  const update = (id: number, input: UpdateInput): Row | null => {
    const existing = getById(id);
    if (!existing) return null;

    const db = getDb();
    const serialized = serializeInput(input);
    const cols = config.allowedColumns.filter(
      (col) => serialized[col] !== undefined
    );

    if (cols.length === 0) return existing;

    const assignments = cols.map((col) => `${col} = @${col}`).join(", ");
    const params: Record<string, unknown> = { id };
    for (const col of cols) {
      params[col] = serialized[col];
    }

    db.prepare(`UPDATE ${config.table} SET ${assignments} WHERE id = @id`).run(
      params
    );

    return getById(id);
  };

  const remove = (id: number): boolean => {
    const db = getDb();
    const info = db
      .prepare(`DELETE FROM ${config.table} WHERE id = ?`)
      .run(id);
    return info.changes > 0;
  };

  return { list, getById, create, update, remove };
}

// ---------------------------------------------------------------------------
// People & CRM
// ---------------------------------------------------------------------------
export const peopleRepo = createCrudRepository<
  Person,
  CreatePersonInput,
  UpdatePersonInput
>({
  table: "people",
  orderBy: "COALESCE(last_met, '') DESC, id DESC",
  allowedColumns: ["name", "context", "company", "last_met", "notes"],
});

export const listPeople = peopleRepo.list;
export const getPersonById = peopleRepo.getById;
export const createPerson = peopleRepo.create;
export const updatePerson = peopleRepo.update;
export const deletePerson = peopleRepo.remove;

// ---------------------------------------------------------------------------
// Events & Meetings
// ---------------------------------------------------------------------------
export const eventsRepo = createCrudRepository<
  EventMeeting,
  CreateEventInput,
  UpdateEventInput
>({
  table: "events_meetings",
  orderBy: "event_date ASC, id DESC",
  allowedColumns: [
    "title",
    "type",
    "event_date",
    "status",
    "person_id",
    "project_topic",
    "notes",
  ],
});

export const listEvents = eventsRepo.list;
export const getEventById = eventsRepo.getById;
export const createEvent = eventsRepo.create;
export const updateEvent = eventsRepo.update;
export const deleteEvent = eventsRepo.remove;

// ---------------------------------------------------------------------------
// Health Logs
// ---------------------------------------------------------------------------
export const healthLogsRepo = createCrudRepository<
  HealthLog,
  CreateHealthLogInput,
  UpdateHealthLogInput
>({
  table: "health_logs",
  orderBy: "log_date DESC, id DESC",
  allowedColumns: [
    "log_date",
    "calories",
    "target_calories",
    "supplements",
    "water_ml",
    "notes",
  ],
});

export const listHealthLogs = healthLogsRepo.list;
export const getHealthLogById = healthLogsRepo.getById;
export const createHealthLog = healthLogsRepo.create;
export const updateHealthLog = healthLogsRepo.update;
export const deleteHealthLog = healthLogsRepo.remove;

// ---------------------------------------------------------------------------
// Daily Habits
// ---------------------------------------------------------------------------
type RawHabitRow = Omit<Habit, "completed"> & { completed: number };

export const habitsRepo = createCrudRepository<
  Habit,
  CreateHabitInput,
  UpdateHabitInput,
  RawHabitRow
>({
  table: "habits",
  orderBy: "log_date DESC, id ASC",
  allowedColumns: ["habit_name", "log_date", "completed"],
  mapRow: (raw) => ({
    ...raw,
    completed: Boolean(raw.completed),
  }),
  serializeInput: (input) => {
    if (input.completed === undefined) return input;
    return {
      ...input,
      completed: input.completed ? 1 : 0,
    };
  },
});

export const listHabits = habitsRepo.list;
export const getHabitById = habitsRepo.getById;
export const createHabit = habitsRepo.create;
export const updateHabit = habitsRepo.update;
export const deleteHabit = habitsRepo.remove;

export function toggleHabit(id: number): Habit | null {
  const existing = getHabitById(id);
  if (!existing) return null;
  return updateHabit(id, { completed: !existing.completed });
}

// ---------------------------------------------------------------------------
// Skills
// ---------------------------------------------------------------------------
export const skillsRepo = createCrudRepository<
  Skill,
  CreateSkillInput,
  UpdateSkillInput
>({
  table: "skills",
  orderBy: "id ASC",
  allowedColumns: ["skill_name", "category", "level"],
});

export const listSkills = skillsRepo.list;
export const getSkillById = skillsRepo.getById;
export const createSkill = skillsRepo.create;
export const updateSkill = skillsRepo.update;
export const deleteSkill = skillsRepo.remove;

// ---------------------------------------------------------------------------
// Learnings
// ---------------------------------------------------------------------------
export const learningsRepo = createCrudRepository<
  Learning,
  CreateLearningInput,
  UpdateLearningInput
>({
  table: "learnings",
  orderBy: "created_at DESC, id DESC",
  allowedColumns: ["title", "category", "takeaway", "skill_id", "event_id"],
});

export const listLearnings = learningsRepo.list;
export const getLearningById = learningsRepo.getById;
export const createLearning = learningsRepo.create;
export const updateLearning = learningsRepo.update;
export const deleteLearning = learningsRepo.remove;
