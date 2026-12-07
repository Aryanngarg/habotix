import { Check } from "lucide-react";
import { listHabits } from "@/lib/db";

export const dynamic = "force-dynamic";

export default function HabitsPage() {
  const habits = listHabits();

  return (
    <div className="flex flex-col gap-6">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <span className="font-sans text-ui-11 uppercase tracking-[0.08em] text-text-md">
            SQLite · habits
          </span>
          <h1 className="font-serif text-display-32 sm:text-display-44 text-text-hi">
            Daily <span className="italic text-accent">Habits</span>
          </h1>
        </div>
        <span className="px-3.5 py-1.5 rounded-pill ember-glass font-sans text-ui-12 text-text-md tabular-nums">
          {habits.length} entries
        </span>
      </div>

      <div className="rounded-panel ember-glass overflow-x-auto">
        {habits.length === 0 ? (
          <div className="p-10 text-center">
            <p className="font-serif text-display-24 text-text-hi">
              No habits logged yet
            </p>
            <p className="font-sans text-ui-13 text-text-md mt-1">
              Log a habit completion on Home to track it here.
            </p>
          </div>
        ) : (
          <table className="w-full border-collapse text-left">
            <thead className="border-b border-rim ember-glass">
              <tr className="h-12">
                <th className="px-5 font-sans text-ui-12 font-medium text-text-md">
                  Habit
                </th>
                <th className="px-5 font-sans text-ui-12 font-medium text-text-md">
                  Date
                </th>
                <th className="px-5 font-sans text-ui-12 font-medium text-text-md">
                  Status
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-rim">
              {habits.map((habit) => (
                <tr
                  key={habit.id}
                  className="h-12 hover:bg-glass-hover/60 transition-colors"
                >
                  <td className="px-5 py-3 font-sans text-ui-14 font-medium text-text-hi">
                    {habit.habit_name}
                  </td>
                  <td className="px-5 py-3 font-sans text-ui-12 text-text-md tabular-nums">
                    {habit.log_date}
                  </td>
                  <td className="px-5 py-3">
                    {habit.completed ? (
                      <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-pill bg-accent text-accent-ink font-sans text-ui-12 font-semibold">
                        <Check className="w-3 h-3" strokeWidth={2.2} />
                        Completed
                      </span>
                    ) : (
                      <span className="inline-flex items-center px-2.5 py-0.5 rounded-pill border border-dashed border-rim-active font-sans text-ui-12 text-text-md">
                        Planned
                      </span>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>
    </div>
  );
}
