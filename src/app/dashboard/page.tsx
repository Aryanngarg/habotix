import Link from "next/link";
import { ArrowUpRight, Flame, HeartPulse, Repeat, Trophy, Users } from "lucide-react";
import { getDashboardData } from "@/lib/dashboard";

export const dynamic = "force-dynamic";

export default function DashboardPage() {
  const data = getDashboardData();
  const { kpis, recentEntries } = data;

  return (
    <div className="flex flex-col gap-6">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <span className="font-sans text-ui-11 uppercase tracking-[0.08em] text-text-md">
            Second Brain · Live SQLite Overview
          </span>
          <h1 className="font-serif text-display-32 sm:text-display-44 text-text-hi">
            Workspace <span className="italic text-accent">Dashboard</span>
          </h1>
        </div>

        <Link
          href="/"
          className="px-4 py-2 rounded-pill bg-accent text-accent-ink font-sans text-ui-13 font-semibold shadow-amber inline-flex items-center gap-1.5"
        >
          <span>Give AI Command</span>
          <ArrowUpRight className="w-4 h-4" strokeWidth={1.8} />
        </Link>
      </div>

      {/* KPI Strip */}
      <section className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <Link
          href="/people"
          className="rounded-panel ember-glass-interactive p-5 flex flex-col justify-between gap-3"
        >
          <div className="flex items-center justify-between text-text-md">
            <span className="font-sans text-ui-11 uppercase tracking-[0.08em]">
              People &amp; CRM
            </span>
            <Users className="w-4 h-4 text-accent" strokeWidth={1.6} />
          </div>
          <span className="font-serif text-display-32 text-text-hi tabular-nums">
            {kpis.totalNetwork}
          </span>
        </Link>

        <Link
          href="/events"
          className="rounded-panel ember-glass-interactive p-5 flex flex-col justify-between gap-3"
        >
          <div className="flex items-center justify-between text-text-md">
            <span className="font-sans text-ui-11 uppercase tracking-[0.08em]">
              Upcoming Hackathons
            </span>
            <Trophy className="w-4 h-4 text-accent" strokeWidth={1.6} />
          </div>
          <span className="font-serif text-display-32 text-text-hi tabular-nums">
            {kpis.upcomingHackathons}
          </span>
        </Link>

        <Link
          href="/health"
          className="rounded-panel ember-glass-interactive p-5 flex flex-col justify-between gap-3"
        >
          <div className="flex items-center justify-between text-text-md">
            <span className="font-sans text-ui-11 uppercase tracking-[0.08em]">
              Today&apos;s Calories
            </span>
            <HeartPulse className="w-4 h-4 text-accent" strokeWidth={1.6} />
          </div>
          <div className="flex items-baseline justify-between gap-2">
            <span className="font-serif text-display-32 text-text-hi tabular-nums">
              {kpis.todayCalories.toLocaleString()}
            </span>
            <span className="font-sans text-ui-12 text-text-md tabular-nums">
              / {kpis.todayTargetCalories.toLocaleString()} kcal
            </span>
          </div>
        </Link>

        <Link
          href="/habits"
          className="rounded-panel ember-glass-interactive p-5 flex flex-col justify-between gap-3"
        >
          <div className="flex items-center justify-between text-text-md">
            <span className="font-sans text-ui-11 uppercase tracking-[0.08em]">
              Habits Streak
            </span>
            <Repeat className="w-4 h-4 text-accent" strokeWidth={1.6} />
          </div>
          <div className="flex items-baseline justify-between gap-2">
            <span className="font-serif text-display-32 text-text-hi tabular-nums">
              {kpis.habitsStreakDays}d
            </span>
            <span className="inline-flex items-center gap-1 font-sans text-ui-12 text-accent tabular-nums">
              <Flame className="w-3.5 h-3.5" strokeWidth={1.6} />
              {kpis.habitsCompletedToday}/{kpis.habitsTotalToday} today
            </span>
          </div>
        </Link>
      </section>

      {/* Organized Database Feed */}
      <section className="rounded-panel ember-glass overflow-hidden">
        <div className="px-5 py-4 border-b border-rim flex items-center justify-between">
          <h2 className="font-serif text-display-24 text-text-hi">
            Organized <span className="italic text-accent">Entries</span>
          </h2>
          <span className="font-sans text-ui-12 text-text-md tabular-nums">
            {recentEntries.length} records
          </span>
        </div>

        {recentEntries.length === 0 ? (
          <div className="p-10 text-center flex flex-col items-center gap-3">
            <p className="font-serif text-display-24 text-text-hi">
              Your Second Brain is clean and ready.
            </p>
            <p className="font-sans text-ui-13 text-text-md max-w-md">
              Head to Home to give your Personal Manager AI a text or voice
              command, and your organized entries will appear here automatically.
            </p>
            <Link
              href="/"
              className="mt-1 px-5 py-2.5 rounded-pill bg-accent text-accent-ink font-sans text-ui-13 font-semibold shadow-amber"
            >
              Start on Home
            </Link>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full border-collapse text-left">
              <thead className="border-b border-rim ember-glass">
                <tr className="h-12">
                  <th className="px-5 font-sans text-ui-12 font-medium text-text-md">
                    Title
                  </th>
                  <th className="px-5 font-sans text-ui-12 font-medium text-text-md">
                    Domain
                  </th>
                  <th className="px-5 font-sans text-ui-12 font-medium text-text-md">
                    Status
                  </th>
                  <th className="px-5 font-sans text-ui-12 font-medium text-text-md">
                    Relation
                  </th>
                  <th className="px-5 font-sans text-ui-12 font-medium text-text-md">
                    Date
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-rim">
                {recentEntries.map((entry) => (
                  <tr
                    key={entry.id}
                    className="h-12 hover:bg-glass-hover/60 transition-colors"
                  >
                    <td className="px-5 py-3 font-sans text-ui-14 font-medium text-text-hi">
                      {entry.title}
                    </td>
                    <td className="px-5 py-3 font-sans text-ui-13 text-text-md">
                      {entry.domain}
                    </td>
                    <td className="px-5 py-3 font-sans text-ui-12 text-accent">
                      {entry.status}
                    </td>
                    <td className="px-5 py-3 font-sans text-ui-13 text-text-md">
                      {entry.relation}
                    </td>
                    <td className="px-5 py-3 font-sans text-ui-12 text-text-md tabular-nums">
                      {entry.updated}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>
    </div>
  );
}
