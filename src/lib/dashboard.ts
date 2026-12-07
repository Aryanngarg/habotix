import { format, parseISO, subDays } from "date-fns";
import { getDb, type EventStatus, type EventType } from "@/lib/db";

export interface CaloriePoint {
  date: string;
  label: string;
  calories: number;
  target: number;
}

export interface EventBreakdownPoint {
  type: EventType;
  count: number;
}

export interface DashboardRelationalRow {
  id: string;
  title: string;
  domain: string;
  status: string;
  statusTone: "default" | "success" | "warning";
  relation: string;
  metric: string;
  updated: string;
  dateKey: string;
}

export interface DashboardPayload {
  todayIso: string;
  kpis: {
    totalNetwork: number;
    upcomingHackathons: number;
    todayCalories: number;
    todayTargetCalories: number;
    calorieProgressPct: number;
    habitsStreakDays: number;
    habitsCompletedToday: number;
    habitsTotalToday: number;
  };
  calorieSeries14d: CaloriePoint[];
  eventsBreakdown: EventBreakdownPoint[];
  recentEntries: DashboardRelationalRow[];
}

export interface EventWithPersonRow {
  id: number;
  title: string;
  type: EventType;
  event_date: string;
  status: EventStatus;
  person_id: number | null;
  person_name: string | null;
  person_company: string | null;
  project_topic: string | null;
  notes: string | null;
}

export interface EventsFilteredPayload {
  todayIso: string;
  upcoming: EventWithPersonRow[];
  pastArchive: EventWithPersonRow[];
}

function computeHabitStreakDays(
  habitRows: { log_date: string; completed: number }[],
  todayIso: string
): number {
  const byDate = new Map<string, boolean>();
  for (const row of habitRows) {
    const prev = byDate.get(row.log_date) ?? false;
    byDate.set(row.log_date, prev || Boolean(row.completed));
  }

  let streak = 0;
  const anchor = parseISO(todayIso);
  for (let offset = 0; offset < 90; offset++) {
    const key = format(subDays(anchor, offset), "yyyy-MM-dd");
    if (byDate.get(key)) {
      streak += 1;
    } else if (offset === 0) {
      // Allow streak to continue if today has not been checked off yet
      continue;
    } else {
      break;
    }
  }
  return streak;
}

export function getDashboardData(
  todayIso = new Date().toISOString().split("T")[0]
): DashboardPayload {
  const db = getDb();

  const totalNetwork = (
    db.prepare("SELECT COUNT(*) AS count FROM people").get() as { count: number }
  ).count;

  const upcomingHackathons = (
    db
      .prepare(
        "SELECT COUNT(*) AS count FROM events_meetings WHERE type = 'Hackathon' AND date(event_date) >= date(?)"
      )
      .get(todayIso) as { count: number }
  ).count;

  const todayHealth = db
    .prepare(
      "SELECT calories, target_calories FROM health_logs WHERE log_date = ? ORDER BY id DESC LIMIT 1"
    )
    .get(todayIso) as { calories: number; target_calories: number } | undefined;

  const todayCalories = todayHealth?.calories ?? 0;
  const todayTargetCalories = todayHealth?.target_calories ?? 2000;
  const calorieProgressPct =
    todayTargetCalories > 0
      ? Math.min(100, Math.round((todayCalories / todayTargetCalories) * 100))
      : 0;

  const allHabitRows = db
    .prepare("SELECT log_date, completed FROM habits ORDER BY log_date DESC")
    .all() as { log_date: string; completed: number }[];
  const todayHabits = allHabitRows.filter((row) => row.log_date === todayIso);
  const habitsCompletedToday = todayHabits.filter((row) =>
    Boolean(row.completed)
  ).length;
  const habitsTotalToday = todayHabits.length;
  const habitsStreakDays = computeHabitStreakDays(allHabitRows, todayIso);

  // Build continuous 14-day calorie series ending on todayIso
  const startDateIso = format(subDays(parseISO(todayIso), 13), "yyyy-MM-dd");
  const healthRows14d = db
    .prepare(
      "SELECT log_date, calories, target_calories FROM health_logs WHERE log_date BETWEEN ? AND ? ORDER BY log_date ASC"
    )
    .all(startDateIso, todayIso) as {
    log_date: string;
    calories: number;
    target_calories: number;
  }[];

  const healthByDate = new Map<
    string,
    { calories: number; target: number }
  >();
  for (const row of healthRows14d) {
    healthByDate.set(row.log_date, {
      calories: row.calories,
      target: row.target_calories || 2000,
    });
  }

  const anchorDate = parseISO(todayIso);
  const calorieSeries14d: CaloriePoint[] = [];
  for (let i = 13; i >= 0; i--) {
    const day = subDays(anchorDate, i);
    const iso = format(day, "yyyy-MM-dd");
    const entry = healthByDate.get(iso);
    calorieSeries14d.push({
      date: iso,
      label: format(day, "MMM d"),
      calories: entry?.calories ?? 0,
      target: entry?.target ?? todayTargetCalories,
    });
  }

  // Events breakdown bar chart (Hackathons vs Meetings vs Conferences)
  const eventCountsRaw = db
    .prepare(
      "SELECT type, COUNT(*) AS count FROM events_meetings GROUP BY type"
    )
    .all() as { type: EventType; count: number }[];

  const countMap = new Map<EventType, number>();
  for (const row of eventCountsRaw) {
    countMap.set(row.type, row.count);
  }

  const eventsBreakdown: EventBreakdownPoint[] = [
    { type: "Hackathon", count: countMap.get("Hackathon") ?? 0 },
    { type: "Meeting", count: countMap.get("Meeting") ?? 0 },
    { type: "Conference", count: countMap.get("Conference") ?? 0 },
  ];

  // Relational workspace table entries pulled live from SQLite
  const recentEvents = db
    .prepare(
      `SELECT e.id, e.title, e.type, e.event_date, e.status, e.project_topic, p.name AS person_name
       FROM events_meetings e
       LEFT JOIN people p ON p.id = e.person_id
       ORDER BY e.id DESC LIMIT 6`
    )
    .all() as {
    id: number;
    title: string;
    type: string;
    event_date: string;
    status: string;
    project_topic: string | null;
    person_name: string | null;
  }[];

  const recentPeople = db
    .prepare(
      "SELECT id, name, context, company, last_met FROM people ORDER BY id DESC LIMIT 6"
    )
    .all() as {
    id: number;
    name: string;
    context: string | null;
    company: string | null;
    last_met: string | null;
  }[];

  const recentHealth = db
    .prepare(
      "SELECT id, log_date, calories, target_calories, supplements FROM health_logs ORDER BY log_date DESC, id DESC LIMIT 4"
    )
    .all() as {
    id: number;
    log_date: string;
    calories: number;
    target_calories: number;
    supplements: string | null;
  }[];

  const recentHabits = db
    .prepare(
      "SELECT id, habit_name, log_date, completed FROM habits ORDER BY id DESC LIMIT 4"
    )
    .all() as {
    id: number;
    habit_name: string;
    log_date: string;
    completed: number;
  }[];

  const recentLearnings = db
    .prepare(
      `SELECT l.id, l.title, l.category, l.created_at, s.skill_name
       FROM learnings l
       LEFT JOIN skills s ON s.id = l.skill_id
       ORDER BY l.id DESC LIMIT 4`
    )
    .all() as {
    id: number;
    title: string;
    category: string | null;
    created_at: string;
    skill_name: string | null;
  }[];

  const recentEntries: DashboardRelationalRow[] = [
    ...recentEvents.map((ev) => ({
      id: `event-${ev.id}`,
      title: ev.title,
      domain: "Hackathons & Meetings",
      status: ev.status,
      statusTone:
        ev.status === "Completed" ? ("success" as const) : ("default" as const),
      relation: ev.person_name || ev.type,
      metric: ev.type,
      updated: ev.event_date.slice(0, 10),
      dateKey: ev.event_date.slice(0, 10),
    })),
    ...recentPeople.map((person) => ({
      id: `person-${person.id}`,
      title: person.company ? `${person.name} — ${person.company}` : person.name,
      domain: "People & CRM",
      status: "Warm",
      statusTone: "success" as const,
      relation: person.context || "Contact",
      metric: "Network",
      updated: person.last_met || todayIso,
      dateKey: person.last_met || todayIso,
    })),
    ...recentHealth.map((log) => ({
      id: `health-${log.id}`,
      title: `Daily Nutrition Log (${log.log_date})`,
      domain: "Health & Nutrition",
      status: log.calories <= log.target_calories ? "On Target" : "Logged",
      statusTone:
        log.calories <= log.target_calories
          ? ("success" as const)
          : ("warning" as const),
      relation: log.supplements || "Meals & Hydration",
      metric: `${log.calories} kcal`,
      updated: log.log_date,
      dateKey: log.log_date,
    })),
    ...recentHabits.map((habit) => ({
      id: `habit-${habit.id}`,
      title: habit.habit_name,
      domain: "Daily Habits",
      status: habit.completed ? "Completed" : "Pending",
      statusTone: habit.completed ? ("success" as const) : ("warning" as const),
      relation: "Daily Routine",
      metric: habit.completed ? "Done" : "Due",
      updated: habit.log_date,
      dateKey: habit.log_date,
    })),
    ...recentLearnings.map((learning) => ({
      id: `learning-${learning.id}`,
      title: learning.title,
      domain: "Skills & Learnings",
      status: "Captured",
      statusTone: "default" as const,
      relation: learning.skill_name || learning.category || "Skill Track",
      metric: learning.category || "Note",
      updated: learning.created_at.slice(0, 10),
      dateKey: learning.created_at.slice(0, 10),
    })),
  ];

  return {
    todayIso,
    kpis: {
      totalNetwork,
      upcomingHackathons,
      todayCalories,
      todayTargetCalories,
      calorieProgressPct,
      habitsStreakDays,
      habitsCompletedToday,
      habitsTotalToday,
    },
    calorieSeries14d,
    eventsBreakdown,
    recentEntries,
  };
}

export function getEventsFiltered(
  todayIso = new Date().toISOString().split("T")[0]
): EventsFilteredPayload {
  const db = getDb();

  const baseSelect = `
    SELECT
      e.id,
      e.title,
      e.type,
      e.event_date,
      e.status,
      e.person_id,
      p.name AS person_name,
      p.company AS person_company,
      e.project_topic,
      e.notes
    FROM events_meetings e
    LEFT JOIN people p ON p.id = e.person_id
  `;

  const upcoming = db
    .prepare(
      `${baseSelect} WHERE date(e.event_date) >= date(?) ORDER BY e.event_date ASC, e.id DESC`
    )
    .all(todayIso) as EventWithPersonRow[];

  const pastArchive = db
    .prepare(
      `${baseSelect} WHERE date(e.event_date) < date(?) ORDER BY e.event_date DESC, e.id DESC`
    )
    .all(todayIso) as EventWithPersonRow[];

  return {
    todayIso,
    upcoming,
    pastArchive,
  };
}
