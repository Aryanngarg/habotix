"use client";

import { useState } from "react";
import {
  Bot,
  Calendar,
  Check,
  FileText,
  Home,
  Mic,
  Network,
  Plus,
  Search,
  Sparkles,
  TrendingUp,
  Upload,
} from "lucide-react";
import { useLumen } from "@/components/lumen/LumenContext";
import {
  AvatarStack,
  FilterChip,
  MatchBadge,
  PriorityFlag,
  SegmentedControl,
  StatusPill,
  TagChip,
} from "@/components/lumen/LumenPrimitives";

const PALETTE_SWATCHES = [
  { name: "--canvas", hex: "#0F0909", desc: "Deep Ember Black" },
  { name: "--glass", hex: "#160D0E", desc: "Smoked Glass (78%)" },
  { name: "--glass-hover", hex: "#2E1718", desc: "Warm Mahogany" },
  { name: "--accent", hex: "#F59E0B", desc: "Glowing Amber", darkText: true },
  { name: "--rose", hex: "#FB7185", desc: "Autumn Rose", darkText: true },
  { name: "--text-hi", hex: "#FAF4F0", desc: "Warm Alabaster", darkText: true },
];

export default function StyleGuidePage() {
  const { customWallpaper, setCustomWallpaper, showToast } = useLumen();
  const [chipActive, setChipActive] = useState(true);
  const [segVal, setSegVal] = useState("summary");

  const handleWallpaperUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === "string") {
        setCustomWallpaper(reader.result);
      }
    };
    reader.readAsDataURL(file);
  };

  return (
    <div className="flex flex-col gap-8">
      {/* Big Serif Headline */}
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <span className="font-sans text-ui-11 uppercase tracking-[0.08em] text-text-md">
            Ember &amp; Obsidian Glass · Assets Board
          </span>
          <h1 className="font-serif text-display-32 sm:text-display-46 text-text-hi">
            A calm, visual <span className="italic text-accent">second brain</span>
          </h1>
        </div>

        <div className="flex items-center gap-2">
          <label className="inline-flex items-center gap-2 px-4 py-2 rounded-pill ember-glass hover:border-rim-active cursor-pointer font-sans text-ui-13 text-text-hi">
            <Upload className="w-4 h-4 text-accent" strokeWidth={1.6} />
            <span>Upload Wallpaper</span>
            <input
              type="file"
              accept="image/*"
              onChange={handleWallpaperUpload}
              className="hidden"
            />
          </label>
          {customWallpaper ? (
            <button
              type="button"
              onClick={() => setCustomWallpaper(null)}
              className="px-3.5 py-2 rounded-pill ember-glass font-sans text-ui-12 text-text-md hover:text-text-hi"
            >
              Reset
            </button>
          ) : null}
        </div>
      </div>

      {/* Palette Swatches */}
      <section className="rounded-panel ember-glass p-6 flex flex-col gap-4">
        <h2 className="font-serif text-display-24 text-text-hi">Color Tokens</h2>
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3">
          {PALETTE_SWATCHES.map((swatch) => (
            <div
              key={swatch.name}
              className="rounded-inner border border-rim overflow-hidden"
            >
              <div
                className="h-16 p-2.5 flex items-end font-sans text-ui-12 font-medium"
                style={{
                  backgroundColor: swatch.hex,
                  color: swatch.darkText ? "#1A0A05" : "#FAF4F0",
                }}
              >
                {swatch.hex}
              </div>
              <div className="p-2.5 bg-canvas/70">
                <div className="font-sans text-ui-12 font-semibold text-text-hi">
                  {swatch.name}
                </div>
                <div className="font-sans text-ui-11 text-text-md">
                  {swatch.desc}
                </div>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* Type Specimen */}
      <section className="rounded-panel ember-glass p-6 flex flex-col gap-4">
        <h2 className="font-serif text-display-24 text-text-hi">Type Specimen</h2>
        <div className="flex flex-col gap-3 divide-y divide-rim">
          <div className="pt-2 flex flex-wrap items-baseline justify-between gap-4">
            <span className="font-serif text-display-46 text-text-hi">
              Display 46 — Good evening, <span className="italic text-accent">Noa</span>
            </span>
            <span className="font-sans text-ui-12 text-text-md tabular-nums">
              Instrument Serif · 46 / 44 / 32 / 24
            </span>
          </div>
          <div className="pt-3 flex flex-wrap items-baseline justify-between gap-4">
            <span className="font-sans text-ui-15 text-text-hi">
              UI &amp; Note Body 15px — Geist sans with 1.75 line-height and tabular numerals: 1,204 words · 96% match
            </span>
            <span className="font-sans text-ui-12 text-text-md tabular-nums">
              Geist · 11 / 12 / 13 / 14 / 15px
            </span>
          </div>
        </div>
      </section>

      {/* Buttons, Chips, Status, Priority, Floating Pill Nav & Dock */}
      <section className="grid grid-cols-1 lg:grid-cols-2 gap-5">
        <div className="rounded-panel ember-glass p-6 flex flex-col gap-5">
          <h2 className="font-serif text-display-24 text-text-hi">
            Navigation, Buttons &amp; Chips
          </h2>

          {/* Floating Pill Nav Specimen */}
          <div className="inline-flex flex-wrap items-center p-1 rounded-pill ember-glass gap-1 w-fit">
            {["Home", "Notes", "Tasks", "Calendar", "Insights"].map((tab, idx) => (
              <span
                key={tab}
                className={`px-3 py-1 rounded-pill font-sans text-ui-12 border ${
                  idx === 1
                    ? "bg-glass-hover border-rim-active text-text-hi font-medium"
                    : "border-transparent text-text-md"
                }`}
              >
                {tab}
              </span>
            ))}
          </div>

          <div className="flex flex-wrap items-center gap-3">
            <button
              type="button"
              onClick={() => showToast("Primary Amber CTA")}
              className="px-5 py-2.5 rounded-pill bg-accent text-accent-ink font-sans text-ui-13 font-semibold shadow-amber"
            >
              Primary Amber
            </button>
            <button
              type="button"
              className="px-4 py-2 rounded-pill ember-glass font-sans text-ui-13 text-text-hi"
            >
              Secondary Glass
            </button>
            <button
              type="button"
              className="px-3 py-2 font-sans text-ui-13 text-text-md hover:text-text-hi"
            >
              Ghost
            </button>
            <button
              type="button"
              aria-label="Icon button"
              className="w-10 h-10 rounded-full ember-glass flex items-center justify-center text-text-hi"
            >
              <Plus className="w-4 h-4" strokeWidth={1.6} />
            </button>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <FilterChip
              label="Active Filter"
              active={chipActive}
              onClick={() => setChipActive((p) => !p)}
            />
            <TagChip tag="#Design" />
            <TagChip tag="#Think" />
            <TagChip tag="#Research" />
            <TagChip tag="#Draft" />
          </div>

          <SegmentedControl
            ariaLabel="Summary or Transcript"
            value={segVal}
            onChange={setSegVal}
            options={[
              { id: "summary", label: "Summary" },
              { id: "transcript", label: "Transcript" },
            ]}
          />
        </div>

        <div className="rounded-panel ember-glass p-6 flex flex-col gap-5">
          <h2 className="font-serif text-display-24 text-text-hi">
            Status, Priority &amp; Dock
          </h2>

          <div className="flex flex-wrap items-center gap-2.5">
            <StatusPill status="Planned" />
            <StatusPill status="In progress" />
            <StatusPill status="Completed" />
            <StatusPill status="Overdue" />
          </div>

          <div className="flex flex-wrap items-center gap-5">
            <PriorityFlag priority="High" />
            <PriorityFlag priority="Med" />
            <PriorityFlag priority="Low" />
            <MatchBadge score={96} compact />
          </div>

          <div className="flex items-center gap-4">
            <AvatarStack userIds={["noa", "maya", "elena", "marcus", "priya"]} />
            <span className="inline-flex items-center gap-1.5 text-ui-12 text-text-md">
              <Check className="w-3.5 h-3.5 text-accent" strokeWidth={2} />
              Copper-rimmed avatars
            </span>
          </div>

          {/* Floating Dock Specimen */}
          <div className="pt-2">
            <div className="inline-flex items-center gap-2 px-2.5 py-2 rounded-pill ember-glass">
              <span className="w-10 h-10 rounded-pill bg-glass-hover border border-rim flex items-center justify-center text-text-hi">
                <Plus className="w-4 h-4" strokeWidth={1.6} />
              </span>
              <span className="w-12 h-12 rounded-full bg-accent text-accent-ink flex items-center justify-center shadow-amber">
                <Mic className="w-5 h-5" strokeWidth={1.8} />
              </span>
              <span className="w-10 h-10 rounded-pill bg-glass-hover border border-rim flex items-center justify-center text-accent">
                <Sparkles className="w-4 h-4" strokeWidth={1.6} />
              </span>
            </div>
          </div>
        </div>
      </section>

      <section className="rounded-panel ember-glass p-6 flex flex-wrap items-center gap-3 text-text-md">
        {[Home, FileText, Calendar, TrendingUp, Network, Search, Mic, Bot, Sparkles].map(
          (Icon, idx) => (
            <span
              key={idx}
              className="w-10 h-10 rounded-full ember-glass flex items-center justify-center"
            >
              <Icon className="w-4 h-4" strokeWidth={1.6} aria-hidden="true" />
            </span>
          )
        )}
      </section>
    </div>
  );
}
