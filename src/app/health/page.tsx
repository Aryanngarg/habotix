"use client";

import { useState } from "react";
import { Check, Droplets, Flame, Pill, Plus, TrendingUp, Utensils } from "lucide-react";
import { PageHeader } from "@/components/layout/PageHeader";
import { KpiCard } from "@/components/layout/KpiCard";

const MEALS = [
  {
    time: "Dec 7, 08:30",
    entry: "Moong Dal Chilla (2, cooked) + 150g Low-Fat Paneer",
    calories: "465 kcal",
    macros: "P 38.4g · C 36.2g · F 16.5g · Fib 7.8g",
    supplements: ["Vitamin D", "Omega 3"],
  },
  {
    time: "Dec 7, 13:15",
    entry: "200g Chicken Breast (grilled) + 150g Cooked Brown Rice + Salad",
    calories: "560 kcal",
    macros: "P 52.0g · C 48.5g · F 11.2g · Fib 5.4g",
    supplements: [],
  },
  {
    time: "Dec 7, 17:00",
    entry: "1 Scoop Whey Isolate + 200g Curd + 15g Chia Seeds",
    calories: "345 kcal",
    macros: "P 36.8g · C 16.0g · F 11.4g · Fib 5.8g",
    supplements: ["Creatine"],
  },
];

export default function HealthPage() {
  const [waterMl, setWaterMl] = useState(2500);

  return (
    <div className="flex flex-col gap-gutter-xl">
      <PageHeader
        icon="health"
        title="Health & Nutrition"
        description="Daily caloric intake, protein and fibre macros, hydration tracking, supplement adherence, and 14-day nutrition trends."
        action={
          <button
            type="button"
            className="inline-flex items-center gap-gutter-xs px-gutter-sm py-1.5 rounded border border-light-outline-variant dark:border-dark-outline-variant bg-light-surface-container-lowest dark:bg-dark-surface-container-lowest text-light-on-surface dark:text-dark-on-surface hover:bg-light-surface-container-low dark:hover:bg-dark-surface-container-low font-label text-label-lg transition-colors duration-state-change ease-state-change"
          >
            <Plus className="w-3.5 h-3.5" aria-hidden="true" />
            <span>Log Meal</span>
          </button>
        }
      />

      <section
        aria-label="Today's health KPIs"
        className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-gutter-md items-stretch"
      >
        <KpiCard
          label="Today's Calories"
          value="1,370"
          meta="/ 2,000 kcal"
          icon={<Flame className="w-3.5 h-3.5" aria-hidden="true" />}
        >
          <div
            className="w-full h-1.5 rounded-full bg-light-surface-container-high dark:bg-dark-surface-container-high overflow-hidden mt-gutter-xs"
            role="progressbar"
            aria-valuenow={1370}
            aria-valuemin={0}
            aria-valuemax={2000}
            aria-label="Calorie intake progress"
          >
            <div className="w-2/3 h-full rounded-full bg-light-secondary dark:bg-dark-secondary" />
          </div>
        </KpiCard>

        <KpiCard
          label="Protein Target"
          value="127.2g"
          meta="85% of 150g"
          metaTone="success"
          icon={<Utensils className="w-3.5 h-3.5" aria-hidden="true" />}
        />

        <div className="h-full p-gutter-md rounded-md border border-light-outline-variant dark:border-dark-outline-variant bg-light-surface-container-low dark:bg-dark-surface-container-low flex flex-col justify-between gap-gutter-sm">
          <div className="flex items-center justify-between">
            <span className="font-label text-label-sm text-light-on-surface-variant dark:text-dark-on-surface-variant">
              Supplements Taken
            </span>
            <Pill
              className="w-3.5 h-3.5 text-light-on-surface-variant dark:text-dark-on-surface-variant"
              aria-hidden="true"
            />
          </div>
          <div className="flex flex-wrap items-center gap-gutter-xs">
            {["Creatine", "Omega 3", "Vitamin D"].map((supp) => (
              <span
                key={supp}
                className="inline-flex items-center gap-1 px-gutter-sm py-0.5 rounded-full bg-light-surface-container-lowest dark:bg-dark-surface-container-lowest text-success border border-light-outline-variant dark:border-dark-outline-variant font-label text-label-sm"
              >
                <Check className="w-3 h-3" aria-hidden="true" />
                {supp}
              </span>
            ))}
          </div>
        </div>

        <div className="h-full p-gutter-md rounded-md border border-light-outline-variant dark:border-dark-outline-variant bg-light-surface-container-low dark:bg-dark-surface-container-low flex flex-col justify-between gap-gutter-sm">
          <div className="flex items-center justify-between">
            <span className="font-label text-label-sm text-light-on-surface-variant dark:text-dark-on-surface-variant">
              Water Intake
            </span>
            <Droplets
              className="w-3.5 h-3.5 text-light-on-surface-variant dark:text-dark-on-surface-variant"
              aria-hidden="true"
            />
          </div>
          <div className="flex items-baseline justify-between gap-gutter-xs">
            <span className="font-headline text-headline-md text-light-on-surface dark:text-dark-on-surface tabular-nums">
              {waterMl.toLocaleString()} ml
            </span>
            <button
              type="button"
              onClick={() => setWaterMl((prev) => prev + 250)}
              className="px-gutter-xs py-0.5 rounded-sm border border-light-outline-variant dark:border-dark-outline-variant bg-light-surface-container-lowest dark:bg-dark-surface-container-lowest text-light-on-surface dark:text-dark-on-surface hover:bg-light-surface-container dark:hover:bg-dark-surface-container font-mono text-mono-sm tabular-nums transition-colors duration-state-change ease-state-change"
            >
              +250 ml
            </button>
          </div>
        </div>
      </section>

      <section aria-labelledby="nutrition-log-heading" className="flex flex-col gap-gutter-sm">
        <div className="flex items-center justify-between gap-gutter-md">
          <div className="flex items-center gap-gutter-sm">
            <Utensils
              className="w-4 h-4 text-light-on-surface-variant dark:text-dark-on-surface-variant"
              aria-hidden="true"
            />
            <h2
              id="nutrition-log-heading"
              className="font-title text-title-md text-light-on-surface dark:text-dark-on-surface"
            >
              Daily Nutrition Log
            </h2>
          </div>
          <span className="font-mono text-mono-sm text-light-on-surface-variant dark:text-dark-on-surface-variant tabular-nums">
            {MEALS.length} entries today
          </span>
        </div>

        <div className="w-full overflow-x-auto rounded-md border border-light-outline-variant dark:border-dark-outline-variant bg-light-surface-container-lowest dark:bg-dark-surface-container-lowest">
          <table className="w-full border-collapse text-left">
            <thead>
              <tr className="border-b border-light-outline-variant dark:border-dark-outline-variant bg-light-surface-container-low dark:bg-dark-surface-container-low">
                <th className="min-w-[116px] px-gutter-sm py-gutter-sm font-label text-label-sm text-light-on-surface dark:text-dark-on-surface border-r border-light-outline-variant dark:border-dark-outline-variant">
                  Time
                </th>
                <th className="px-gutter-sm py-gutter-sm font-label text-label-sm text-light-on-surface-variant dark:text-dark-on-surface-variant border-r border-light-outline-variant dark:border-dark-outline-variant">
                  Meal / Preparation
                </th>
                <th className="min-w-[96px] px-gutter-sm py-gutter-sm font-label text-label-sm text-light-on-surface-variant dark:text-dark-on-surface-variant border-r border-light-outline-variant dark:border-dark-outline-variant">
                  Calories
                </th>
                <th className="min-w-[140px] px-gutter-sm py-gutter-sm font-label text-label-sm text-light-on-surface-variant dark:text-dark-on-surface-variant border-r border-light-outline-variant dark:border-dark-outline-variant">
                  Supplements
                </th>
                <th className="px-gutter-sm py-gutter-sm font-label text-label-sm text-light-on-surface-variant dark:text-dark-on-surface-variant">
                  Macro Split
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-light-outline-variant dark:divide-dark-outline-variant">
              {MEALS.map((meal) => (
                <tr
                  key={meal.time}
                  className="hover:bg-light-surface-container-low dark:hover:bg-dark-surface-container-low transition-colors duration-state-change ease-state-change"
                >
                  <td className="px-gutter-sm py-gutter-sm border-r border-light-outline-variant dark:border-dark-outline-variant font-mono text-mono-sm text-light-on-surface-variant dark:text-dark-on-surface-variant tabular-nums">
                    {meal.time}
                  </td>
                  <td className="px-gutter-sm py-gutter-sm border-r border-light-outline-variant dark:border-dark-outline-variant font-label text-label-lg text-light-on-surface dark:text-dark-on-surface">
                    {meal.entry}
                  </td>
                  <td className="px-gutter-sm py-gutter-sm border-r border-light-outline-variant dark:border-dark-outline-variant font-mono text-mono-sm text-light-on-surface dark:text-dark-on-surface tabular-nums">
                    {meal.calories}
                  </td>
                  <td className="px-gutter-sm py-gutter-sm border-r border-light-outline-variant dark:border-dark-outline-variant">
                    {meal.supplements.length === 0 ? (
                      <span className="font-label text-label-sm text-light-on-surface-variant dark:text-dark-on-surface-variant">
                        —
                      </span>
                    ) : (
                      <div className="flex flex-wrap items-center gap-1">
                        {meal.supplements.map((supp) => (
                          <span
                            key={supp}
                            className="inline-flex items-center px-gutter-xs py-0.5 rounded-sm bg-light-surface-container dark:bg-dark-surface-container text-light-on-surface dark:text-dark-on-surface border border-light-outline-variant dark:border-dark-outline-variant font-label text-label-sm"
                          >
                            {supp}
                          </span>
                        ))}
                      </div>
                    )}
                  </td>
                  <td className="px-gutter-sm py-gutter-sm font-mono text-mono-sm text-light-on-surface-variant dark:text-dark-on-surface-variant tabular-nums">
                    {meal.macros}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>

      <section
        aria-labelledby="calorie-trend-heading"
        className="p-gutter-lg rounded-md border border-light-outline-variant dark:border-dark-outline-variant bg-light-surface-container-lowest dark:bg-dark-surface-container-lowest flex items-center justify-between gap-gutter-md"
      >
        <div className="flex items-center gap-gutter-sm">
          <TrendingUp
            className="w-4 h-4 text-light-secondary dark:text-dark-secondary"
            aria-hidden="true"
          />
          <div>
            <h2
              id="calorie-trend-heading"
              className="font-title text-title-md text-light-on-surface dark:text-dark-on-surface"
            >
              14-Day Calorie &amp; Macro Trend
            </h2>
            <p className="font-body text-body-sm text-light-on-surface-variant dark:text-dark-on-surface-variant">
              Recharts visualization container ready to bind to SQLite nutrition entries.
            </p>
          </div>
        </div>
        <span className="font-mono text-mono-sm text-light-on-surface dark:text-dark-on-surface tabular-nums">
          1,940 kcal avg
        </span>
      </section>
    </div>
  );
}
