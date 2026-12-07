"use client";

import { useState } from "react";
import { Check, CheckCircle2, Flame, Plus, Repeat } from "lucide-react";
import { PageHeader } from "@/components/layout/PageHeader";
import { KpiCard } from "@/components/layout/KpiCard";

interface HabitRow {
  id: string;
  name: string;
  history: boolean[];
  today: boolean;
  streak: number;
}

const INITIAL_HABITS: HabitRow[] = [
  {
    id: "workout",
    name: "Workout (45m)",
    history: [true, true, false, true, true, true],
    today: true,
    streak: 4,
  },
  {
    id: "read",
    name: "Read 20 mins",
    history: [true, true, true, true, true, true],
    today: true,
    streak: 7,
  },
  {
    id: "cold-shower",
    name: "Cold Shower",
    history: [true, false, true, true, true, true],
    today: false,
    streak: 5,
  },
  {
    id: "deep-work",
    name: "Deep Work Block (90m)",
    history: [true, true, true, true, true, true],
    today: true,
    streak: 18,
  },
];

export default function HabitsPage() {
  const [habits, setHabits] = useState<HabitRow[]>(INITIAL_HABITS);

  const completedToday = habits.filter((h) => h.today).length;
  const completionPct = Math.round((completedToday / habits.length) * 100);

  const toggleToday = (id: string) => {
    setHabits((prev) =>
      prev.map((habit) =>
        habit.id === id
          ? {
              ...habit,
              today: !habit.today,
              streak: !habit.today ? habit.streak + 1 : Math.max(0, habit.streak - 1),
            }
          : habit
      )
    );
  };

  return (
    <div className="flex flex-col gap-gutter-xl">
      <PageHeader
        icon="habits"
        title="Daily Habits"
        description="7-day execution matrix, streak counters, and weekly consistency tracking across core routines."
        action={
          <button
            type="button"
            className="inline-flex items-center gap-gutter-xs px-gutter-sm py-1.5 rounded border border-light-outline-variant dark:border-dark-outline-variant bg-light-surface-container-lowest dark:bg-dark-surface-container-lowest text-light-on-surface dark:text-dark-on-surface hover:bg-light-surface-container-low dark:hover:bg-dark-surface-container-low font-label text-label-lg transition-colors duration-state-change ease-state-change"
          >
            <Plus className="w-3.5 h-3.5" aria-hidden="true" />
            <span>New Habit</span>
          </button>
        }
      />

      <section
        aria-label="Habit summary metrics"
        className="grid grid-cols-1 sm:grid-cols-3 gap-gutter-md items-stretch"
      >
        <KpiCard
          label="Habits Completed"
          value={`${completedToday} of ${habits.length} done`}
          meta={`${completionPct}%`}
          metaTone="success"
          icon={<CheckCircle2 className="w-3.5 h-3.5" aria-hidden="true" />}
        />
        <KpiCard
          label="Longest Active Streak"
          value="18 days"
          meta="Deep Work"
          icon={<Flame className="w-3.5 h-3.5" aria-hidden="true" />}
        />
        <KpiCard
          label="7-Day Consistency"
          value="88%"
          meta="24/28 checks"
          metaTone="accent"
          icon={<Repeat className="w-3.5 h-3.5" aria-hidden="true" />}
        />
      </section>

      <section aria-labelledby="habit-board-heading" className="flex flex-col gap-gutter-sm">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-gutter-sm">
            <Repeat
              className="w-4 h-4 text-light-on-surface-variant dark:text-dark-on-surface-variant"
              aria-hidden="true"
            />
            <h2
              id="habit-board-heading"
              className="font-title text-title-md text-light-on-surface dark:text-dark-on-surface"
            >
              Habit Streak Board (7-Day)
            </h2>
          </div>
          <span className="font-mono text-mono-sm text-light-on-surface-variant dark:text-dark-on-surface-variant tabular-nums">
            Dec 1 – Dec 7
          </span>
        </div>

        <div className="rounded-md border border-light-outline-variant dark:border-dark-outline-variant bg-light-surface-container-lowest dark:bg-dark-surface-container-lowest overflow-x-auto">
          <table className="w-full border-collapse text-left">
            <thead>
              <tr className="border-b border-light-outline-variant dark:border-dark-outline-variant bg-light-surface-container-low dark:bg-dark-surface-container-low">
                <th className="px-gutter-sm py-gutter-sm font-label text-label-sm text-light-on-surface-variant dark:text-dark-on-surface-variant">
                  Habit
                </th>
                {["T", "W", "T", "F", "S", "S"].map((day, idx) => (
                  <th
                    key={idx}
                    className="px-1.5 py-gutter-sm text-center font-mono text-mono-sm text-light-on-surface-variant dark:text-dark-on-surface-variant"
                  >
                    {day}
                  </th>
                ))}
                <th className="px-1.5 py-gutter-sm text-center font-mono text-mono-sm text-light-secondary dark:text-dark-secondary">
                  M
                </th>
                <th className="px-gutter-sm py-gutter-sm text-right font-mono text-mono-sm text-light-on-surface-variant dark:text-dark-on-surface-variant">
                  Streak
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-light-outline-variant dark:divide-dark-outline-variant">
              {habits.map((habit) => (
                <tr key={habit.id}>
                  <td className="px-gutter-sm py-gutter-sm font-label text-label-lg text-light-on-surface dark:text-dark-on-surface">
                    {habit.name}
                  </td>
                  {habit.history.map((done, idx) => (
                    <td key={idx} className="px-1.5 py-gutter-sm text-center">
                      {done ? (
                        <span className="inline-flex items-center justify-center w-5 h-5 rounded-sm bg-light-primary dark:bg-dark-primary text-light-on-primary dark:text-dark-on-primary">
                          <Check className="w-3 h-3" aria-hidden="true" />
                        </span>
                      ) : (
                        <span className="inline-flex items-center justify-center w-5 h-5 rounded-sm border border-light-outline-variant dark:border-dark-outline-variant" />
                      )}
                    </td>
                  ))}
                  <td className="px-1.5 py-gutter-sm text-center">
                    <button
                      type="button"
                      onClick={() => toggleToday(habit.id)}
                      aria-label={`Toggle ${habit.name} today`}
                      aria-pressed={habit.today}
                      className={`inline-flex items-center justify-center w-5 h-5 rounded-sm transition-colors duration-state-change ease-state-change ${
                        habit.today
                          ? "bg-light-secondary dark:bg-dark-secondary text-light-on-secondary dark:text-dark-on-secondary"
                          : "border border-light-outline-variant dark:border-dark-outline-variant hover:border-light-secondary dark:hover:border-dark-secondary"
                      }`}
                    >
                      {habit.today ? <Check className="w-3 h-3" aria-hidden="true" /> : null}
                    </button>
                  </td>
                  <td className="px-gutter-sm py-gutter-sm text-right font-mono text-mono-sm text-light-on-surface dark:text-dark-on-surface tabular-nums">
                    {habit.streak}d
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>
    </div>
  );
}
