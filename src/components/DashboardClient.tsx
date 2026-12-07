"use client";

import { useEffect, useMemo, useState } from "react";
import {
  Bar,
  BarChart,
  CartesianGrid,
  Line,
  LineChart,
  ReferenceLine,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import {
  Calendar,
  Flame,
  Kanban,
  Repeat,
  Table2,
  TrendingUp,
  Trophy,
  Users,
  Zap,
} from "lucide-react";
import { PageHeader } from "@/components/layout/PageHeader";
import { KpiCard } from "@/components/layout/KpiCard";
import type { DashboardPayload } from "@/lib/dashboard";

type ViewTab = "table" | "kanban" | "calendar";

const DOMAIN_FILTERS = [
  "All",
  "People & CRM",
  "Hackathons & Meetings",
  "Health & Nutrition",
  "Daily Habits",
  "Skills & Learnings",
] as const;

interface DashboardClientProps {
  data: DashboardPayload;
}

export function DashboardClient({ data }: DashboardClientProps) {
  const [activeTab, setActiveTab] = useState<ViewTab>("table");
  const [domainFilter, setDomainFilter] =
    useState<(typeof DOMAIN_FILTERS)[number]>("All");
  const [chartsReady, setChartsReady] = useState(false);

  useEffect(() => {
    setChartsReady(true);
  }, []);

  const filteredEntries = useMemo(() => {
    if (domainFilter === "All") return data.recentEntries;
    return data.recentEntries.filter((entry) => entry.domain === domainFilter);
  }, [data.recentEntries, domainFilter]);

  const { kpis, calorieSeries14d, eventsBreakdown } = data;

  return (
    <div className="flex flex-col gap-gutter-lg">
      <PageHeader
        icon="dashboard"
        title="Dashboard (Overview)"
        description="Unified relational workspace linking your personal CRM, upcoming hackathons, nutrition logs, daily habit streaks, and active learning tracks."
      />

      {/* 1. KPI Counters */}
      <section
        aria-label="Workspace summary metrics"
        className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-gutter-md items-stretch"
      >
        <KpiCard
          label="Total Network"
          value={String(kpis.totalNetwork)}
          meta="contacts"
          icon={<Users className="w-3.5 h-3.5" aria-hidden="true" />}
        />

        <KpiCard
          label="Upcoming Hackathons"
          value={String(kpis.upcomingHackathons)}
          meta="scheduled"
          metaTone="accent"
          icon={<Trophy className="w-3.5 h-3.5" aria-hidden="true" />}
        />

        <KpiCard
          label="Today's Calories"
          value={kpis.todayCalories.toLocaleString()}
          meta={`/ ${kpis.todayTargetCalories.toLocaleString()} kcal`}
          icon={<Flame className="w-3.5 h-3.5" aria-hidden="true" />}
        >
          <div
            className="w-full h-1.5 rounded-full bg-light-surface-container-high dark:bg-dark-surface-container-high overflow-hidden mt-gutter-xs"
            role="progressbar"
            aria-valuenow={kpis.todayCalories}
            aria-valuemin={0}
            aria-valuemax={kpis.todayTargetCalories}
            aria-label="Today's calorie progress"
          >
            <div
              className="h-full rounded-full bg-light-secondary dark:bg-dark-secondary transition-all duration-surface-enter"
              style={{ width: `${kpis.calorieProgressPct}%` }}
            />
          </div>
        </KpiCard>

        <KpiCard
          label="Habits Streak"
          value={`${kpis.habitsStreakDays} day${kpis.habitsStreakDays === 1 ? "" : "s"}`}
          meta={`${kpis.habitsCompletedToday}/${kpis.habitsTotalToday} today`}
          metaTone="success"
          icon={<Repeat className="w-3.5 h-3.5" aria-hidden="true" />}
        />
      </section>

      {/* 2. Recharts Visualizations */}
      <section
        aria-label="Analytics charts"
        className="grid grid-cols-1 lg:grid-cols-12 gap-gutter-md items-stretch"
      >
        {/* Daily Calorie Intake Line Chart (14 Days) */}
        <div className="lg:col-span-7 p-gutter-lg rounded-md border border-light-outline-variant dark:border-dark-outline-variant bg-light-surface-container-lowest dark:bg-dark-surface-container-lowest flex flex-col gap-gutter-md min-w-0">
          <div className="flex flex-wrap items-center justify-between gap-gutter-sm">
            <div className="flex items-center gap-gutter-sm">
              <TrendingUp
                className="w-4 h-4 text-light-secondary dark:text-dark-secondary"
                aria-hidden="true"
              />
              <h2 className="font-title text-title-md text-light-on-surface dark:text-dark-on-surface">
                Daily Calorie Intake (14 Days)
              </h2>
            </div>
            <span className="font-mono text-mono-sm text-light-on-surface-variant dark:text-dark-on-surface-variant tabular-nums">
              Target: {kpis.todayTargetCalories.toLocaleString()} kcal
            </span>
          </div>

          <div className="w-full h-64 min-w-0">
            {chartsReady ? (
              <ResponsiveContainer width="100%" height="100%">
                <LineChart
                  data={calorieSeries14d}
                  margin={{ top: 10, right: 12, left: -12, bottom: 0 }}
                >
                  <CartesianGrid
                    strokeDasharray="3 3"
                    stroke="#C8C5CB"
                    strokeOpacity={0.45}
                    vertical={false}
                  />
                  <XAxis
                    dataKey="label"
                    tick={{ fontSize: 11, fill: "#77767B" }}
                    tickLine={false}
                    axisLine={{ stroke: "#C8C5CB" }}
                    minTickGap={16}
                  />
                  <YAxis
                    tick={{ fontSize: 11, fill: "#77767B" }}
                    tickLine={false}
                    axisLine={false}
                    domain={[0, "dataMax + 400"]}
                  />
                  <Tooltip
                    contentStyle={{
                      backgroundColor: "#FFFFFF",
                      borderColor: "#C8C5CB",
                      borderRadius: "6px",
                      fontSize: "12px",
                      color: "#1A1B22",
                    }}
                    formatter={(value) => [`${value ?? 0} kcal`, "Calories"]}
                  />
                  <ReferenceLine
                    y={kpis.todayTargetCalories}
                    stroke="#77767B"
                    strokeDasharray="5 4"
                    strokeWidth={1.5}
                    label={{
                      value: "Target",
                      position: "insideTopRight",
                      fill: "#77767B",
                      fontSize: 11,
                    }}
                  />
                  <Line
                    type="monotone"
                    dataKey="calories"
                    stroke="#0051D5"
                    strokeWidth={2}
                    dot={{ r: 3, fill: "#0051D5" }}
                    activeDot={{ r: 5, fill: "#0051D5" }}
                  />
                </LineChart>
              </ResponsiveContainer>
            ) : (
              <div className="w-full h-full rounded bg-light-surface-container-low dark:bg-dark-surface-container-low animate-pulse" />
            )}
          </div>
        </div>

        {/* Events Breakdown Bar Chart */}
        <div className="lg:col-span-5 p-gutter-lg rounded-md border border-light-outline-variant dark:border-dark-outline-variant bg-light-surface-container-lowest dark:bg-dark-surface-container-lowest flex flex-col gap-gutter-md min-w-0">
          <div className="flex items-center justify-between gap-gutter-sm">
            <div className="flex items-center gap-gutter-sm">
              <Trophy
                className="w-4 h-4 text-light-on-surface-variant dark:text-dark-on-surface-variant"
                aria-hidden="true"
              />
              <h2 className="font-title text-title-md text-light-on-surface dark:text-dark-on-surface">
                Events Breakdown
              </h2>
            </div>
            <span className="font-mono text-mono-sm text-light-on-surface-variant dark:text-dark-on-surface-variant tabular-nums">
              {eventsBreakdown.reduce((acc, item) => acc + item.count, 0)} total
            </span>
          </div>

          <div className="w-full h-64 min-w-0">
            {chartsReady ? (
              <ResponsiveContainer width="100%" height="100%">
                <BarChart
                  data={eventsBreakdown}
                  margin={{ top: 10, right: 12, left: -16, bottom: 0 }}
                >
                  <CartesianGrid
                    strokeDasharray="3 3"
                    stroke="#C8C5CB"
                    strokeOpacity={0.45}
                    vertical={false}
                  />
                  <XAxis
                    dataKey="type"
                    tick={{ fontSize: 12, fill: "#77767B" }}
                    tickLine={false}
                    axisLine={{ stroke: "#C8C5CB" }}
                  />
                  <YAxis
                    allowDecimals={false}
                    tick={{ fontSize: 11, fill: "#77767B" }}
                    tickLine={false}
                    axisLine={false}
                  />
                  <Tooltip
                    contentStyle={{
                      backgroundColor: "#FFFFFF",
                      borderColor: "#C8C5CB",
                      borderRadius: "6px",
                      fontSize: "12px",
                      color: "#1A1B22",
                    }}
                    formatter={(value) => [`${value ?? 0}`, "Count"]}
                  />
                  <Bar
                    dataKey="count"
                    fill="#0051D5"
                    radius={[4, 4, 0, 0]}
                    maxBarSize={52}
                  />
                </BarChart>
              </ResponsiveContainer>
            ) : (
              <div className="w-full h-full rounded bg-light-surface-container-low dark:bg-dark-surface-container-low animate-pulse" />
            )}
          </div>
        </div>
      </section>

      {/* 3. Live Relational Workspace Database */}
      <section aria-label="Relational workspace database" className="flex flex-col gap-gutter-md">
        <div className="flex flex-wrap items-center justify-between gap-gutter-md border-b border-light-outline-variant dark:border-dark-outline-variant">
          <div role="tablist" aria-label="Database views" className="flex items-center gap-gutter-xs">
            {[
              { id: "table" as const, label: "Table", icon: <Table2 className="w-4 h-4" aria-hidden="true" /> },
              { id: "kanban" as const, label: "Kanban", icon: <Kanban className="w-4 h-4" aria-hidden="true" /> },
              { id: "calendar" as const, label: "Calendar", icon: <Calendar className="w-4 h-4" aria-hidden="true" /> },
            ].map((tab) => {
              const selected = activeTab === tab.id;
              return (
                <button
                  key={tab.id}
                  role="tab"
                  type="button"
                  aria-selected={selected}
                  onClick={() => setActiveTab(tab.id)}
                  className={`inline-flex items-center gap-gutter-xs px-gutter-md py-gutter-sm border-b-2 transition-colors duration-state-change ease-state-change ${
                    selected
                      ? "border-light-primary dark:border-dark-primary text-light-on-surface dark:text-dark-on-surface"
                      : "border-transparent text-light-on-surface-variant dark:text-dark-on-surface-variant hover:text-light-on-surface dark:hover:text-dark-on-surface hover:bg-light-surface-container-low dark:hover:bg-dark-surface-container-low rounded-t"
                  }`}
                >
                  {tab.icon}
                  <span className="font-label text-label-lg">{tab.label}</span>
                </button>
              );
            })}
          </div>

          <div className="flex flex-wrap items-center gap-gutter-xs pb-gutter-xs">
            {DOMAIN_FILTERS.map((filter) => {
              const active = domainFilter === filter;
              return (
                <button
                  key={filter}
                  type="button"
                  onClick={() => setDomainFilter(filter)}
                  className={`px-gutter-sm py-1 rounded-sm font-label text-label-sm border transition-colors duration-state-change ease-state-change ${
                    active
                      ? "bg-light-primary dark:bg-dark-primary text-light-on-primary dark:text-dark-on-primary border-light-primary dark:border-dark-primary"
                      : "bg-light-surface-container-lowest dark:bg-dark-surface-container-lowest text-light-on-surface-variant dark:text-dark-on-surface-variant border-light-outline-variant dark:border-dark-outline-variant hover:bg-light-surface-container-low dark:hover:bg-dark-surface-container-low"
                  }`}
                >
                  {filter}
                </button>
              );
            })}
          </div>
        </div>

        {activeTab === "table" && (
          <div className="w-full overflow-x-auto rounded-md border border-light-outline-variant dark:border-dark-outline-variant bg-light-surface-container-lowest dark:bg-dark-surface-container-lowest">
            <table className="w-full border-collapse text-left">
              <thead>
                <tr className="border-b border-light-outline-variant dark:border-dark-outline-variant bg-light-surface-container-low dark:bg-dark-surface-container-low">
                  <th className="px-gutter-sm py-gutter-sm font-label text-label-sm text-light-on-surface-variant dark:text-dark-on-surface-variant border-r border-light-outline-variant dark:border-dark-outline-variant">
                    Title
                  </th>
                  <th className="px-gutter-sm py-gutter-sm font-label text-label-sm text-light-on-surface-variant dark:text-dark-on-surface-variant border-r border-light-outline-variant dark:border-dark-outline-variant">
                    Domain
                  </th>
                  <th className="min-w-[112px] px-gutter-sm py-gutter-sm font-label text-label-sm text-light-on-surface-variant dark:text-dark-on-surface-variant border-r border-light-outline-variant dark:border-dark-outline-variant">
                    Status
                  </th>
                  <th className="min-w-[128px] px-gutter-sm py-gutter-sm font-label text-label-sm text-light-on-surface-variant dark:text-dark-on-surface-variant border-r border-light-outline-variant dark:border-dark-outline-variant">
                    Relation
                  </th>
                  <th className="px-gutter-sm py-gutter-sm font-label text-label-sm text-light-on-surface-variant dark:text-dark-on-surface-variant border-r border-light-outline-variant dark:border-dark-outline-variant">
                    Metric
                  </th>
                  <th className="px-gutter-sm py-gutter-sm font-label text-label-sm text-light-on-surface dark:text-dark-on-surface">
                    Date
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-light-outline-variant dark:divide-dark-outline-variant">
                {filteredEntries.map((entry) => (
                  <tr
                    key={entry.id}
                    className="hover:bg-light-surface-container-low dark:hover:bg-dark-surface-container-low transition-colors duration-state-change ease-state-change"
                  >
                    <td className="px-gutter-sm py-gutter-sm border-r border-light-outline-variant dark:border-dark-outline-variant font-label text-label-lg text-light-on-surface dark:text-dark-on-surface">
                      {entry.title}
                    </td>
                    <td className="px-gutter-sm py-gutter-sm border-r border-light-outline-variant dark:border-dark-outline-variant font-body text-body-sm text-light-on-surface-variant dark:text-dark-on-surface-variant">
                      {entry.domain}
                    </td>
                    <td className="px-gutter-sm py-gutter-sm border-r border-light-outline-variant dark:border-dark-outline-variant">
                      <span
                        className={`inline-flex items-center px-gutter-sm py-0.5 rounded-sm border border-light-outline-variant dark:border-dark-outline-variant font-label text-label-sm ${
                          entry.statusTone === "success"
                            ? "bg-light-surface-container-low dark:bg-dark-surface-container-low text-success"
                            : entry.statusTone === "warning"
                            ? "bg-light-surface-container-low dark:bg-dark-surface-container-low text-warning"
                            : "bg-light-surface-container dark:bg-dark-surface-container text-light-on-surface dark:text-dark-on-surface"
                        }`}
                      >
                        {entry.status}
                      </span>
                    </td>
                    <td className="px-gutter-sm py-gutter-sm border-r border-light-outline-variant dark:border-dark-outline-variant">
                      <span className="inline-flex items-center gap-1 px-gutter-xs py-0.5 rounded-sm bg-light-surface-container-low dark:bg-dark-surface-container-low text-light-on-surface dark:text-dark-on-surface border border-light-outline-variant dark:border-dark-outline-variant font-label text-label-sm">
                        <Zap className="w-3 h-3 text-light-on-surface-variant dark:text-dark-on-surface-variant" aria-hidden="true" />
                        {entry.relation}
                      </span>
                    </td>
                    <td className="px-gutter-sm py-gutter-sm border-r border-light-outline-variant dark:border-dark-outline-variant font-mono text-mono-sm text-light-on-surface dark:text-dark-on-surface tabular-nums">
                      {entry.metric}
                    </td>
                    <td className="px-gutter-sm py-gutter-sm font-mono text-mono-sm text-light-on-surface-variant dark:text-dark-on-surface-variant tabular-nums">
                      {entry.updated}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}

        {activeTab === "kanban" && (
          <div className="grid grid-cols-1 md:grid-cols-3 gap-gutter-md items-stretch">
            {[
              {
                column: "Attention / Pending",
                items: filteredEntries.filter((e) => e.statusTone === "warning"),
              },
              {
                column: "Active & Upcoming",
                items: filteredEntries.filter((e) => e.statusTone === "default"),
              },
              {
                column: "Completed & Healthy",
                items: filteredEntries.filter((e) => e.statusTone === "success"),
              },
            ].map((col) => (
              <div
                key={col.column}
                className="p-gutter-md rounded-md border border-light-outline-variant dark:border-dark-outline-variant bg-light-surface-container-low dark:bg-dark-surface-container-low flex flex-col gap-gutter-sm"
              >
                <div className="flex items-center justify-between pb-gutter-xs">
                  <span className="font-label text-label-lg text-light-on-surface dark:text-dark-on-surface">
                    {col.column}
                  </span>
                  <span className="font-mono text-mono-sm text-light-on-surface-variant dark:text-dark-on-surface-variant tabular-nums">
                    {col.items.length}
                  </span>
                </div>
                {col.items.map((item) => (
                  <div
                    key={item.id}
                    className="p-gutter-md rounded bg-light-surface-container-lowest dark:bg-dark-surface-container-lowest border border-light-outline-variant dark:border-dark-outline-variant flex flex-col gap-gutter-xs"
                  >
                    <span className="font-body text-body-md font-medium text-light-on-surface dark:text-dark-on-surface">
                      {item.title}
                    </span>
                    <span className="font-label text-label-sm text-light-on-surface-variant dark:text-dark-on-surface-variant">
                      {item.domain} · {item.relation}
                    </span>
                  </div>
                ))}
              </div>
            ))}
          </div>
        )}

        {activeTab === "calendar" && (
          <div className="rounded-md border border-light-outline-variant dark:border-dark-outline-variant bg-light-surface-container-lowest dark:bg-dark-surface-container-lowest p-gutter-md flex flex-col gap-gutter-sm">
            <div className="flex items-center justify-between pb-gutter-xs border-b border-light-outline-variant dark:border-dark-outline-variant">
              <span className="font-title text-title-md text-light-on-surface dark:text-dark-on-surface">
                Chronological Activity Feed
              </span>
              <span className="font-mono text-mono-sm text-light-on-surface-variant dark:text-dark-on-surface-variant tabular-nums">
                {filteredEntries.length} items
              </span>
            </div>
            <div className="divide-y divide-light-outline-variant dark:divide-dark-outline-variant">
              {filteredEntries.map((entry) => (
                <div
                  key={entry.id}
                  className="py-gutter-sm flex flex-wrap items-center justify-between gap-gutter-sm"
                >
                  <div className="flex items-center gap-gutter-md min-w-0">
                    <span className="font-mono text-mono-sm text-light-on-surface-variant dark:text-dark-on-surface-variant tabular-nums shrink-0">
                      {entry.dateKey}
                    </span>
                    <span className="font-label text-label-lg text-light-on-surface dark:text-dark-on-surface truncate">
                      {entry.title}
                    </span>
                  </div>
                  <span className="font-label text-label-sm text-light-secondary dark:text-dark-secondary">
                    {entry.domain}
                  </span>
                </div>
              ))}
            </div>
          </div>
        )}
      </section>
    </div>
  );
}
