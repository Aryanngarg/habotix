import { listHealthLogs } from "@/lib/db";

export const dynamic = "force-dynamic";

export default function HealthPage() {
  const logs = listHealthLogs();
  const latest = logs[0];

  return (
    <div className="flex flex-col gap-6">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <span className="font-sans text-ui-11 uppercase tracking-[0.08em] text-text-md">
            SQLite · health_logs
          </span>
          <h1 className="font-serif text-display-32 sm:text-display-44 text-text-hi">
            Health &amp; <span className="italic text-accent">Nutrition</span>
          </h1>
        </div>
        <span className="px-3.5 py-1.5 rounded-pill ember-glass font-sans text-ui-12 text-text-md tabular-nums">
          {latest ? `${latest.calories} / ${latest.target_calories} kcal` : "0 logs"}
        </span>
      </div>

      <div className="rounded-panel ember-glass overflow-x-auto">
        {logs.length === 0 ? (
          <div className="p-10 text-center">
            <p className="font-serif text-display-24 text-text-hi">
              No health logs yet
            </p>
            <p className="font-sans text-ui-13 text-text-md mt-1">
              Tell your Personal Manager AI what you ate or drank on Home.
            </p>
          </div>
        ) : (
          <table className="w-full border-collapse text-left">
            <thead className="border-b border-rim ember-glass">
              <tr className="h-12">
                <th className="px-5 font-sans text-ui-12 font-medium text-text-md">
                  Date
                </th>
                <th className="px-5 font-sans text-ui-12 font-medium text-text-md">
                  Calories
                </th>
                <th className="px-5 font-sans text-ui-12 font-medium text-text-md">
                  Target
                </th>
                <th className="px-5 font-sans text-ui-12 font-medium text-text-md">
                  Water
                </th>
                <th className="px-5 font-sans text-ui-12 font-medium text-text-md">
                  Supplements
                </th>
                <th className="px-5 font-sans text-ui-12 font-medium text-text-md">
                  Notes
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-rim">
              {logs.map((log) => (
                <tr
                  key={log.id}
                  className="h-12 hover:bg-glass-hover/60 transition-colors"
                >
                  <td className="px-5 py-3 font-sans text-ui-12 text-text-md tabular-nums">
                    {log.log_date}
                  </td>
                  <td className="px-5 py-3 font-sans text-ui-14 font-semibold text-accent tabular-nums">
                    {log.calories} kcal
                  </td>
                  <td className="px-5 py-3 font-sans text-ui-12 text-text-md tabular-nums">
                    {log.target_calories} kcal
                  </td>
                  <td className="px-5 py-3 font-sans text-ui-12 text-text-hi tabular-nums">
                    {log.water_ml} ml
                  </td>
                  <td className="px-5 py-3 font-sans text-ui-13 text-text-hi">
                    {log.supplements || "—"}
                  </td>
                  <td className="px-5 py-3 font-sans text-ui-12 text-text-md max-w-md">
                    {log.notes || "—"}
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
