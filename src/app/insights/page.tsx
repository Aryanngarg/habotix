"use client";

import { useState } from "react";
import { Sparkles } from "lucide-react";
import { useLumen } from "@/components/lumen/LumenContext";
import { PriorityFlag, StatusPill } from "@/components/lumen/LumenPrimitives";
import {
  INSIGHTS_HEATMAP_DAYS,
  INSIGHTS_HEATMAP_HOURS,
  INSIGHTS_HEATMAP_MATRIX,
  INSIGHTS_SCATTER_DATA,
  KNOWLEDGE_RADAR_DATA,
} from "@/lib/lumen-data";

type RangeOption = "Today" | "Last 10 days" | "Month";

function getHeatColor(value: number): string {
  if (value >= 85) return "#E4E4E7";
  if (value >= 65) return "rgba(228, 228, 231, 0.60)";
  if (value >= 40) return "rgba(228, 228, 231, 0.30)";
  if (value >= 20) return "rgba(228, 228, 231, 0.15)";
  return "rgba(212, 212, 216, 0.06)";
}

export default function InsightsPage() {
  const { tasks } = useLumen();
  const [range, setRange] = useState<RangeOption>("Last 10 days");
  const [hoveredCell, setHoveredCell] = useState<{
    day: string;
    hour: string;
    value: number;
  } | null>(null);

  const radarData = KNOWLEDGE_RADAR_DATA[range];
  const activeTasks = tasks.slice(0, 3);
  const heatmapHours7 = INSIGHTS_HEATMAP_HOURS.slice(0, 7);

  // Build inline SVG 6-axis radar geometry
  const cx = 130;
  const cy = 115;
  const maxR = 78;
  const radarPoints = radarData.map((item, idx) => {
    const angle = (idx / radarData.length) * Math.PI * 2 - Math.PI / 2;
    const r = (item.score / 100) * maxR;
    return {
      ...item,
      x: cx + Math.cos(angle) * r,
      y: cy + Math.sin(angle) * r,
      lx: cx + Math.cos(angle) * (maxR + 22),
      ly: cy + Math.sin(angle) * (maxR + 18),
      ax: cx + Math.cos(angle) * maxR,
      ay: cy + Math.sin(angle) * maxR,
    };
  });

  const radarPolygon = radarPoints.map((p) => `${p.x},${p.y}`).join(" ");

  return (
    <div className="flex flex-col gap-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div className="flex items-center gap-3.5">
          <div
            className="w-12 h-12 rounded-full text-accent-ink flex items-center justify-center font-sans text-ui-14 font-semibold"
            style={{
              background: "linear-gradient(135deg, #E4E4E7 0%, #71717A 100%)",
            }}
          >
            NR
          </div>
          <div>
            <div className="flex items-center gap-2.5">
              <h1 className="font-serif text-display-32 sm:text-display-44 text-text-hi">
                Noa <span className="italic text-accent">Rivera</span>
              </h1>
              <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-pill bg-accent-soft border border-accent-30 font-sans text-ui-12 font-medium text-accent">
                <span className="w-1.5 h-1.5 rounded-full bg-accent" aria-hidden="true" />
                In focus
              </span>
            </div>
            <p className="font-sans text-ui-13 text-text-md">
              Cognitive rhythm, focus density, and knowledge growth.
            </p>
          </div>
        </div>

        <select
          value={range}
          onChange={(e) => setRange(e.target.value as RangeOption)}
          aria-label="Insights date range"
          className="h-10 px-4 rounded-pill ember-glass font-sans text-ui-13 text-text-hi focus:outline-none cursor-pointer"
        >
          <option value="Today" className="bg-canvas">Today</option>
          <option value="Last 10 days" className="bg-canvas">Last 10 days</option>
          <option value="Month" className="bg-canvas">Month</option>
        </select>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
        {/* 1. Hour-vs-Focus Dot Scatter (Inline SVG) */}
        <section className="lg:col-span-6 rounded-panel ember-glass p-6 flex flex-col gap-4">
          <div className="flex items-center justify-between">
            <div>
              <h2 className="font-serif text-display-24 text-text-hi">
                Productivity Scatter
              </h2>
              <p className="font-sans text-ui-12 text-text-md">
                Hour of day vs. focus %
              </p>
            </div>
            <span className="font-sans text-ui-12 text-accent tabular-nums">
              Peak: 10:00 (94%)
            </span>
          </div>

          <div className="w-full h-56">
            <svg
              viewBox="0 0 420 190"
              className="w-full h-full overflow-visible"
              role="img"
              aria-label="Hour vs focus dot scatter"
            >
              {[25, 50, 75, 100].map((pct) => {
                const y = 160 - (pct / 100) * 140;
                return (
                  <g key={pct}>
                    <line
                      x1="34"
                      y1={y}
                      x2="405"
                      y2={y}
                      stroke="rgba(255,168,130,0.14)"
                      strokeDasharray="3 3"
                    />
                    <text
                      x="26"
                      y={y + 4}
                      textAnchor="end"
                      fill="#B89F9A"
                      fontSize="10"
                    >
                      {pct}%
                    </text>
                  </g>
                );
              })}

              {INSIGHTS_SCATTER_DATA.map((pt) => {
                const x = 44 + ((pt.hour - 8) / 12) * 350;
                const y = 160 - (pt.focus / 100) * 140;
                const isAmber = pt.tier === "yellow";
                const isOutline = pt.tier === "outline";
                return (
                  <g key={pt.hour}>
                    <circle
                      cx={x}
                      cy={y}
                      r={isAmber ? 6 : 5}
                      fill={
                        isAmber
                          ? "#E4E4E7"
                          : isOutline
                          ? "transparent"
                          : "#A1A1AA"
                      }
                      stroke={isOutline ? "#E4E4E7" : "none"}
                      strokeWidth={isOutline ? 1.5 : 0}
                    />
                    <text
                      x={x}
                      y="180"
                      textAnchor="middle"
                      fill="#B89F9A"
                      fontSize="10"
                    >
                      {pt.hour}h
                    </text>
                  </g>
                );
              })}
            </svg>
          </div>
        </section>

        {/* 2. 6-Axis Knowledge Radar (Inline SVG) */}
        <section className="lg:col-span-6 rounded-panel ember-glass p-6 flex flex-col gap-4">
          <div className="flex flex-wrap items-start justify-between gap-3">
            <div>
              <h2 className="font-serif text-display-24 text-text-hi">
                Knowledge Radar
              </h2>
              <p className="font-sans text-ui-12 text-text-md">
                6-axis synthesis balance
              </p>
            </div>
            <div className="flex items-center gap-2 px-3 py-1.5 rounded-pill bg-accent-soft border border-accent-30">
              <Sparkles className="w-3.5 h-3.5 text-accent" strokeWidth={1.6} aria-hidden="true" />
              <span className="font-serif text-ui-15 text-accent tabular-nums">
                Improved by 19%
              </span>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-12 gap-4 items-center">
            <div className="sm:col-span-7 flex justify-center">
              <svg
                viewBox="0 0 260 230"
                className="w-full max-w-[260px] h-56"
                role="img"
                aria-label="6-axis knowledge radar"
              >
                {[0.33, 0.66, 1].map((scale) => {
                  const ringPts = radarData
                    .map((_, idx) => {
                      const angle =
                        (idx / radarData.length) * Math.PI * 2 - Math.PI / 2;
                      const x = cx + Math.cos(angle) * maxR * scale;
                      const y = cy + Math.sin(angle) * maxR * scale;
                      return `${x},${y}`;
                    })
                    .join(" ");
                  return (
                    <polygon
                      key={scale}
                      points={ringPts}
                      fill="none"
                      stroke="rgba(255,168,130,0.16)"
                      strokeWidth={1}
                    />
                  );
                })}

                {radarPoints.map((pt) => (
                  <g key={pt.axis}>
                    <line
                      x1={cx}
                      y1={cy}
                      x2={pt.ax}
                      y2={pt.ay}
                      stroke="rgba(255,168,130,0.16)"
                      strokeWidth={1}
                    />
                    <text
                      x={pt.lx}
                      y={pt.ly}
                      textAnchor="middle"
                      dominantBaseline="middle"
                      fill="#B89F9A"
                      fontSize="11"
                    >
                      {pt.axis}
                    </text>
                  </g>
                ))}

                <polygon
                  points={radarPolygon}
                  fill="rgba(228, 228, 231, 0.25)"
                  stroke="#E4E4E7"
                  strokeWidth={2}
                />

                {radarPoints.map((pt) => (
                  <circle
                    key={pt.axis}
                    cx={pt.x}
                    cy={pt.y}
                    r={3.5}
                    fill="#E4E4E7"
                  />
                ))}
              </svg>
            </div>

            <div className="sm:col-span-5 flex flex-col gap-2.5">
              <span className="font-sans text-ui-11 uppercase tracking-[0.08em] text-text-md">
                To improve (2/6)
              </span>
              <div className="flex flex-wrap gap-1.5">
                <span className="px-2.5 py-1 rounded-pill border border-dashed border-rim-active font-sans text-ui-12 text-text-hi">
                  Review
                </span>
                <span className="px-2.5 py-1 rounded-pill border border-dashed border-rim-active font-sans text-ui-12 text-text-hi">
                  Planning
                </span>
              </div>
              <p className="font-sans text-ui-12 text-text-md pt-1">
                Schedule one 25m weekly review block to balance capture velocity.
              </p>
            </div>
          </div>
        </section>

        {/* 3. 10-day x 7-hour Focus Heatmap */}
        <section className="lg:col-span-12 rounded-panel ember-glass p-6 flex flex-col gap-4">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <h2 className="font-serif text-display-24 text-text-hi">
                Focus Heatmap
              </h2>
              <p className="font-sans text-ui-12 text-text-md">
                10-day × 7-hour deep-work intensity matrix
              </p>
            </div>

            {hoveredCell ? (
              <div className="px-3 py-1.5 rounded-pill ember-glass font-sans text-ui-12 text-text-hi tabular-nums">
                {hoveredCell.day} · {hoveredCell.hour} —{" "}
                <span className="text-accent font-semibold">{hoveredCell.value}% focus</span>
              </div>
            ) : (
              <div className="flex items-center gap-2 font-sans text-ui-12 text-text-md">
                <span>Low</span>
                {[10, 30, 50, 75, 95].map((step) => (
                  <span
                    key={step}
                    className="w-3.5 h-3.5 rounded"
                    style={{ backgroundColor: getHeatColor(step) }}
                  />
                ))}
                <span>High</span>
              </div>
            )}
          </div>

          <div className="overflow-x-auto">
            <div className="min-w-[540px] flex flex-col gap-1.5">
              <div className="grid grid-cols-10 gap-1.5 pl-14">
                {INSIGHTS_HEATMAP_DAYS.map((day) => (
                  <span
                    key={day}
                    className="text-center font-sans text-[11px] text-text-md tabular-nums"
                  >
                    {day}
                  </span>
                ))}
              </div>

              {heatmapHours7.map((hour, hIdx) => (
                <div key={hour} className="flex items-center gap-1.5">
                  <span className="w-12 text-right pr-2 font-sans text-[11px] text-text-md tabular-nums shrink-0">
                    {hour}
                  </span>
                  <div className="flex-1 grid grid-cols-10 gap-1.5">
                    {INSIGHTS_HEATMAP_DAYS.map((day, dIdx) => {
                      const value = INSIGHTS_HEATMAP_MATRIX[dIdx]?.[hIdx] ?? 0;
                      return (
                        <button
                          key={`${day}-${hour}`}
                          type="button"
                          onMouseEnter={() => setHoveredCell({ day, hour, value })}
                          onFocus={() => setHoveredCell({ day, hour, value })}
                          aria-label={`${day} at ${hour}: ${value}% focus`}
                          className="h-7 rounded-lg border border-rim hover:border-accent transition-transform duration-fast hover:scale-105"
                          style={{ backgroundColor: getHeatColor(value) }}
                        />
                      );
                    })}
                  </div>
                </div>
              ))}
            </div>
          </div>
        </section>
      </div>

      <section className="flex flex-col gap-3">
        <h2 className="font-serif text-display-24 text-text-hi">
          Active <span className="italic text-accent">Focus</span> Queue
        </h2>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          {activeTasks.map((task) => (
            <div
              key={task.id}
              className="rounded-panel ember-glass-interactive p-4 flex flex-col gap-3"
            >
              <div className="flex items-center justify-between gap-2">
                <StatusPill status={task.status} />
                <PriorityFlag priority={task.priority} />
              </div>
              <h3 className="font-sans text-ui-14 font-medium text-text-hi">
                {task.title}
              </h3>
              <span className="font-sans text-ui-12 text-text-md tabular-nums">
                {task.dueDate} · {task.duration}
              </span>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
}
