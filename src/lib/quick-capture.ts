import { z } from "zod";
import { Type, type Schema } from "@google/genai";
import {
  createEvent,
  createHabit,
  createHealthLog,
  createLearning,
  createPerson,
  createSkill,
  getDb,
  getEventById,
  getPersonById,
  getSkillById,
  updateHabit,
  updateHealthLog,
  updatePerson,
  type EventStatus,
  type EventType,
  type SkillLevel,
} from "./db";

export const CaptureCategorySchema = z.enum([
  "PEOPLE",
  "EVENT",
  "MEETING",
  "HEALTH",
  "HABIT",
  "LEARNING",
]);

export type CaptureCategory = z.infer<typeof CaptureCategorySchema>;

export const CaptureActionDataSchema = z
  .object({
    // PEOPLE
    name: z.string().trim().min(1).optional(),
    context: z.string().trim().nullable().optional(),
    company: z.string().trim().nullable().optional(),
    last_met: z.string().trim().nullable().optional(),

    // EVENT / MEETING
    title: z.string().trim().min(1).optional(),
    type: z.enum(["Meeting", "Hackathon", "Conference"]).optional(),
    event_date: z.string().trim().optional(),
    status: z.enum(["Upcoming", "Completed"]).optional(),
    person_id: z.number().int().positive().nullable().optional(),
    person_name: z.string().trim().min(1).nullable().optional(),
    project_topic: z.string().trim().nullable().optional(),

    // HEALTH
    log_date: z.string().trim().optional(),
    calories: z.number().int().min(0).optional(),
    target_calories: z.number().int().min(0).optional(),
    supplements: z.string().trim().nullable().optional(),
    water_ml: z.number().int().min(0).optional(),

    // HABIT
    habit_name: z.string().trim().min(1).optional(),
    completed: z.boolean().optional(),

    // LEARNING / SKILL
    category: z.string().trim().nullable().optional(),
    takeaway: z.string().trim().nullable().optional(),
    skill_id: z.number().int().positive().nullable().optional(),
    skill_name: z.string().trim().min(1).nullable().optional(),
    skill_level: z.enum(["Beginner", "Intermediate", "Advanced"]).optional(),
    event_id: z.number().int().positive().nullable().optional(),

    // Shared
    notes: z.string().trim().nullable().optional(),
  })
  .passthrough();

export const CaptureActionSchema = z.object({
  category: CaptureCategorySchema,
  data: CaptureActionDataSchema,
});

export const GeminiCaptureResponseSchema = z.object({
  transcript: z.string().optional(),
  actions: z.array(CaptureActionSchema),
});

export type CaptureAction = z.infer<typeof CaptureActionSchema>;
export type GeminiCaptureResponse = z.infer<typeof GeminiCaptureResponseSchema>;

export interface ModificationRecord {
  category: CaptureCategory;
  table:
    | "people"
    | "events_meetings"
    | "health_logs"
    | "habits"
    | "skills"
    | "learnings";
  operation: "inserted" | "updated" | "matched";
  rowId: number;
  summary: string;
  row: Record<string, unknown>;
}

export const GEMINI_CAPTURE_SCHEMA: Schema = {
  type: Type.OBJECT,
  properties: {
    transcript: {
      type: Type.STRING,
      description:
        "Exact transcription of the audio or normalized summary of the raw text input.",
    },
    actions: {
      type: Type.ARRAY,
      description:
        "One or more structured Life OS database actions extracted from the note.",
      items: {
        type: Type.OBJECT,
        properties: {
          category: {
            type: Type.STRING,
            enum: ["PEOPLE", "EVENT", "MEETING", "HEALTH", "HABIT", "LEARNING"],
          },
          data: {
            type: Type.OBJECT,
            description:
              "Fields matching the target SQLite table columns for the chosen category.",
            properties: {
              name: { type: Type.STRING },
              context: { type: Type.STRING, nullable: true },
              company: { type: Type.STRING, nullable: true },
              last_met: { type: Type.STRING, nullable: true },
              title: { type: Type.STRING },
              type: {
                type: Type.STRING,
                enum: ["Meeting", "Hackathon", "Conference"],
              },
              event_date: { type: Type.STRING },
              status: {
                type: Type.STRING,
                enum: ["Upcoming", "Completed"],
              },
              person_id: { type: Type.INTEGER, nullable: true },
              person_name: { type: Type.STRING, nullable: true },
              project_topic: { type: Type.STRING, nullable: true },
              log_date: { type: Type.STRING },
              calories: { type: Type.INTEGER },
              target_calories: { type: Type.INTEGER },
              supplements: { type: Type.STRING, nullable: true },
              water_ml: { type: Type.INTEGER },
              habit_name: { type: Type.STRING },
              completed: { type: Type.BOOLEAN },
              category: { type: Type.STRING, nullable: true },
              takeaway: { type: Type.STRING, nullable: true },
              skill_id: { type: Type.INTEGER, nullable: true },
              skill_name: { type: Type.STRING, nullable: true },
              skill_level: {
                type: Type.STRING,
                enum: ["Beginner", "Intermediate", "Advanced"],
              },
              event_id: { type: Type.INTEGER, nullable: true },
              notes: { type: Type.STRING, nullable: true },
            },
          },
        },
        required: ["category", "data"],
      },
    },
  },
  required: ["actions"],
};

export function buildCaptureSystemInstruction(todayIsoDate: string): string {
  const weekday = new Date(`${todayIsoDate}T00:00:00Z`).toLocaleDateString(
    "en-US",
    { weekday: "long", timeZone: "UTC" }
  );

  return `You are the Life OS Second Brain ingestion parser.
Today's exact date is ${todayIsoDate} (${weekday}).

Convert the user's voice note or raw text into a strict JSON object with:
- "transcript": verbatim transcription (if audio) or clean text of the user note.
- "actions": an array of { "category", "data" } items mapped to the local SQLite schema.

Rules:
1. Resolve ALL relative dates ("today", "tomorrow", "next Friday", "this weekend", "yesterday") into strict ISO YYYY-MM-DD strings (or "YYYY-MM-DD HH:MM:SS" for timed events) relative to ${todayIsoDate}.
2. Extract multiple actions when a single note spans multiple domains (e.g., meeting a person AND logging a learning takeaway or meal).
3. Category column mappings:
   - PEOPLE: { name (required), context, company, last_met (YYYY-MM-DD), notes }
   - EVENT or MEETING: { title (required), type ('Meeting' | 'Hackathon' | 'Conference'), event_date (YYYY-MM-DD or YYYY-MM-DD HH:MM:SS), status ('Upcoming' | 'Completed'), person_name (contact name if mentioned), project_topic, notes }
   - HEALTH: { log_date (YYYY-MM-DD, default ${todayIsoDate}), calories (integer kcal for this entry), target_calories, supplements (comma-separated string), water_ml (integer ml for this entry), notes (meal details, preparation state, macros) }
   - HABIT: { habit_name (required), log_date (YYYY-MM-DD, default ${todayIsoDate}), completed (boolean) }
   - LEARNING: { title (required), category, takeaway, skill_name, skill_level ('Beginner' | 'Intermediate' | 'Advanced') }
4. Only return valid JSON matching the schema.`;
}

function findPersonByName(name: string) {
  const db = getDb();
  return db
    .prepare(
      "SELECT * FROM people WHERE LOWER(TRIM(name)) = LOWER(TRIM(?)) LIMIT 1"
    )
    .get(name) as ReturnType<typeof getPersonById> | undefined;
}

function findPersonMentionedInText(text: string): number | null {
  if (!text.trim()) return null;
  const db = getDb();
  const people = db.prepare("SELECT id, name FROM people").all() as {
    id: number;
    name: string;
  }[];
  const lowered = text.toLowerCase();

  for (const person of people) {
    const trimmed = person.name.trim().toLowerCase();
    if (!trimmed) continue;
    if (lowered.includes(trimmed)) {
      return person.id;
    }
    const firstName = trimmed.split(/\s+/)[0];
    if (
      firstName &&
      firstName.length >= 3 &&
      new RegExp(`\\b${escapeRegExp(firstName)}\\b`, "i").test(text)
    ) {
      return person.id;
    }
  }
  return null;
}

function escapeRegExp(value: string): string {
  return value.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
}

function mergeCommaValues(
  existing: string | null,
  incoming: string | null | undefined
): string | null {
  const cleanIncoming = incoming?.trim();
  if (!cleanIncoming) return existing;
  if (!existing?.trim()) return cleanIncoming;

  const existingItems = existing
    .split(",")
    .map((s) => s.trim())
    .filter(Boolean);
  const existingSet = new Set(existingItems.map((s) => s.toLowerCase()));

  for (const item of cleanIncoming.split(",").map((s) => s.trim())) {
    if (item && !existingSet.has(item.toLowerCase())) {
      existingItems.push(item);
      existingSet.add(item.toLowerCase());
    }
  }
  return existingItems.join(", ");
}

function mergeNotes(
  existing: string | null,
  incoming: string | null | undefined
): string | null {
  const cleanIncoming = incoming?.trim();
  if (!cleanIncoming) return existing;
  if (!existing?.trim()) return cleanIncoming;
  if (existing.includes(cleanIncoming)) return existing;
  return `${existing} | ${cleanIncoming}`;
}

function normalizeIsoDate(
  value: string | null | undefined,
  fallback: string
): string {
  if (!value) return fallback;
  const match = value.match(/\d{4}-\d{2}-\d{2}/);
  return match ? match[0] : fallback;
}

/**
 * Applies structured Gemini actions to SQLite inside a single transaction
 * with deduplication, health increment, and person-linking guardrails.
 */
export function applyCaptureActions(
  actions: CaptureAction[],
  options: { todayIsoDate: string; rawText: string }
): ModificationRecord[] {
  const db = getDb();
  const modifications: ModificationRecord[] = [];
  const batchPeopleByName = new Map<string, number>();

  const runTransaction = db.transaction(() => {
    for (const action of actions) {
      const { category, data } = action;

      if (category === "PEOPLE") {
        const personName = data.name?.trim();
        if (!personName) continue;

        const existing = findPersonByName(personName);
        if (existing) {
          batchPeopleByName.set(personName.toLowerCase(), existing.id);
          const hasUpdates =
            Boolean(data.context) ||
            Boolean(data.company) ||
            Boolean(data.last_met) ||
            Boolean(data.notes);

          const updated = hasUpdates
            ? updatePerson(existing.id, {
                context: data.context ?? existing.context,
                company: data.company ?? existing.company,
                last_met: data.last_met ?? existing.last_met,
                notes: mergeNotes(existing.notes, data.notes),
              }) ?? existing
            : existing;

          modifications.push({
            category,
            table: "people",
            operation: hasUpdates ? "updated" : "matched",
            rowId: updated.id,
            summary: `${hasUpdates ? "Updated" : "Matched existing"} contact ${updated.name}`,
            row: updated as unknown as Record<string, unknown>,
          });
        } else {
          const inserted = createPerson({
            name: personName,
            context: data.context ?? null,
            company: data.company ?? null,
            last_met: data.last_met ?? options.todayIsoDate,
            notes: data.notes ?? null,
          });
          batchPeopleByName.set(personName.toLowerCase(), inserted.id);

          modifications.push({
            category,
            table: "people",
            operation: "inserted",
            rowId: inserted.id,
            summary: `Created contact ${inserted.name}`,
            row: inserted as unknown as Record<string, unknown>,
          });
        }
        continue;
      }

      if (category === "EVENT" || category === "MEETING") {
        const title = data.title?.trim() || "Untitled Event";
        const eventType: EventType =
          data.type ?? (category === "MEETING" ? "Meeting" : "Hackathon");
        const status: EventStatus = data.status ?? "Upcoming";
        const eventDate = data.event_date?.trim() || options.todayIsoDate;

        let resolvedPersonId: number | null = null;
        if (data.person_id && getPersonById(data.person_id)) {
          resolvedPersonId = data.person_id;
        } else if (data.person_name) {
          const key = data.person_name.toLowerCase();
          if (batchPeopleByName.has(key)) {
            resolvedPersonId = batchPeopleByName.get(key)!;
          } else {
            const existing = findPersonByName(data.person_name);
            if (existing) {
              resolvedPersonId = existing.id;
              batchPeopleByName.set(key, existing.id);
            } else {
              const createdPerson = createPerson({
                name: data.person_name,
                last_met: options.todayIsoDate,
                notes: `Linked via ${title}`,
              });
              resolvedPersonId = createdPerson.id;
              batchPeopleByName.set(key, createdPerson.id);
              modifications.push({
                category: "PEOPLE",
                table: "people",
                operation: "inserted",
                rowId: createdPerson.id,
                summary: `Created contact ${createdPerson.name} for event link`,
                row: createdPerson as unknown as Record<string, unknown>,
              });
            }
          }
        } else {
          resolvedPersonId = findPersonMentionedInText(
            `${options.rawText} ${title} ${data.notes ?? ""}`
          );
        }

        const inserted = createEvent({
          title,
          type: eventType,
          event_date: eventDate,
          status,
          person_id: resolvedPersonId,
          project_topic: data.project_topic ?? null,
          notes: data.notes ?? null,
        });

        modifications.push({
          category,
          table: "events_meetings",
          operation: "inserted",
          rowId: inserted.id,
          summary: `Scheduled ${inserted.type.toLowerCase()}: ${inserted.title}${
            resolvedPersonId ? ` (linked person #${resolvedPersonId})` : ""
          }`,
          row: inserted as unknown as Record<string, unknown>,
        });
        continue;
      }

      if (category === "HEALTH") {
        const logDate = normalizeIsoDate(data.log_date, options.todayIsoDate);
        const existing = db
          .prepare(
            "SELECT * FROM health_logs WHERE log_date = ? ORDER BY id DESC LIMIT 1"
          )
          .get(logDate) as
          | {
              id: number;
              log_date: string;
              calories: number;
              target_calories: number;
              supplements: string | null;
              water_ml: number;
              notes: string | null;
            }
          | undefined;

        const addCalories = data.calories ?? 0;
        const addWater = data.water_ml ?? 0;

        if (existing) {
          const updated = updateHealthLog(existing.id, {
            calories: existing.calories + addCalories,
            target_calories: data.target_calories ?? existing.target_calories,
            supplements: mergeCommaValues(existing.supplements, data.supplements),
            water_ml: existing.water_ml + addWater,
            notes: mergeNotes(existing.notes, data.notes),
          })!;

          modifications.push({
            category,
            table: "health_logs",
            operation: "updated",
            rowId: updated.id,
            summary: `Updated ${logDate} health log (+${addCalories} kcal → ${updated.calories} kcal)`,
            row: updated as unknown as Record<string, unknown>,
          });
        } else {
          const inserted = createHealthLog({
            log_date: logDate,
            calories: addCalories,
            target_calories: data.target_calories ?? 2000,
            supplements: data.supplements ?? null,
            water_ml: addWater,
            notes: data.notes ?? null,
          });

          modifications.push({
            category,
            table: "health_logs",
            operation: "inserted",
            rowId: inserted.id,
            summary: `Created ${logDate} health log (${inserted.calories} kcal)`,
            row: inserted as unknown as Record<string, unknown>,
          });
        }
        continue;
      }

      if (category === "HABIT") {
        const habitName = data.habit_name?.trim() || data.title?.trim();
        if (!habitName) continue;

        const logDate = normalizeIsoDate(data.log_date, options.todayIsoDate);
        const completed = data.completed ?? true;

        const existing = db
          .prepare(
            "SELECT id, habit_name, log_date, completed FROM habits WHERE LOWER(TRIM(habit_name)) = LOWER(TRIM(?)) AND log_date = ? LIMIT 1"
          )
          .get(habitName, logDate) as
          | { id: number; habit_name: string; log_date: string; completed: number }
          | undefined;

        if (existing) {
          const updated = updateHabit(existing.id, { completed })!;
          modifications.push({
            category,
            table: "habits",
            operation: "updated",
            rowId: updated.id,
            summary: `Updated habit "${updated.habit_name}" (${updated.completed ? "done" : "pending"})`,
            row: updated as unknown as Record<string, unknown>,
          });
        } else {
          const inserted = createHabit({
            habit_name: habitName,
            log_date: logDate,
            completed,
          });
          modifications.push({
            category,
            table: "habits",
            operation: "inserted",
            rowId: inserted.id,
            summary: `Logged habit "${inserted.habit_name}" (${inserted.completed ? "done" : "pending"})`,
            row: inserted as unknown as Record<string, unknown>,
          });
        }
        continue;
      }

      if (category === "LEARNING") {
        const title = data.title?.trim() || "Untitled Learning";
        let resolvedSkillId: number | null =
          data.skill_id && getSkillById(data.skill_id) ? data.skill_id : null;

        if (!resolvedSkillId && data.skill_name) {
          const existingSkill = db
            .prepare(
              "SELECT * FROM skills WHERE LOWER(TRIM(skill_name)) = LOWER(TRIM(?)) LIMIT 1"
            )
            .get(data.skill_name) as { id: number; skill_name: string } | undefined;

          if (existingSkill) {
            resolvedSkillId = existingSkill.id;
          } else {
            const level: SkillLevel = data.skill_level ?? "Intermediate";
            const createdSkill = createSkill({
              skill_name: data.skill_name,
              category: data.category ?? null,
              level,
            });
            resolvedSkillId = createdSkill.id;
            modifications.push({
              category: "LEARNING",
              table: "skills",
              operation: "inserted",
              rowId: createdSkill.id,
              summary: `Created skill "${createdSkill.skill_name}"`,
              row: createdSkill as unknown as Record<string, unknown>,
            });
          }
        }

        const resolvedEventId =
          data.event_id && getEventById(data.event_id) ? data.event_id : null;

        const inserted = createLearning({
          title,
          category: data.category ?? null,
          takeaway: data.takeaway ?? data.notes ?? null,
          skill_id: resolvedSkillId,
          event_id: resolvedEventId,
        });

        modifications.push({
          category,
          table: "learnings",
          operation: "inserted",
          rowId: inserted.id,
          summary: `Captured learning "${inserted.title}"`,
          row: inserted as unknown as Record<string, unknown>,
        });
      }
    }
  });

  runTransaction();
  return modifications;
}
