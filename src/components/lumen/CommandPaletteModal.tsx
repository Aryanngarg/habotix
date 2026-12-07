"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import {
  ArrowRight,
  Calendar,
  CheckSquare,
  FileText,
  Home,
  Network,
  Palette,
  Search,
  Sparkles,
  TrendingUp,
} from "lucide-react";
import { useLumen } from "@/components/lumen/LumenContext";

const SCREEN_SHORTCUTS = [
  { label: "Dashboard (Hero)", href: "/", icon: Home },
  { label: "Note Editor", href: "/notes", icon: FileText },
  { label: "Tasks & Kanban", href: "/tasks", icon: CheckSquare },
  { label: "Focus Planner", href: "/calendar", icon: Calendar },
  { label: "Insights Dashboard", href: "/insights", icon: TrendingUp },
  { label: "Knowledge Graph", href: "/graph", icon: Network },
  { label: "Assets & Style Guide", href: "/style-guide", icon: Palette },
];

export function CommandPaletteModal() {
  const router = useRouter();
  const {
    isPaletteOpen,
    paletteMode,
    paletteQuery,
    openPalette,
    closePalette,
    notes,
    tasks,
    setActiveNoteId,
  } = useLumen();

  const [query, setQuery] = useState("");
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (isPaletteOpen) {
      setQuery(paletteQuery);
      const t = window.setTimeout(() => inputRef.current?.focus(), 20);
      return () => window.clearTimeout(t);
    }
  }, [isPaletteOpen, paletteQuery]);

  const filteredNotes = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return notes.slice(0, 4);
    return notes.filter(
      (n) =>
        n.title.toLowerCase().includes(q) ||
        n.preview.toLowerCase().includes(q) ||
        n.tags.some((t) => t.toLowerCase().includes(q))
    );
  }, [notes, query]);

  const filteredTasks = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return tasks.slice(0, 3);
    return tasks.filter((t) => t.title.toLowerCase().includes(q));
  }, [tasks, query]);

  const filteredScreens = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return SCREEN_SHORTCUTS.slice(0, 4);
    return SCREEN_SHORTCUTS.filter((s) => s.label.toLowerCase().includes(q));
  }, [query]);

  if (!isPaletteOpen) return null;

  const openNote = (noteId: string) => {
    setActiveNoteId(noteId);
    closePalette();
    router.push("/notes");
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="Command Palette and Ask AI"
      onClick={closePalette}
      className="fixed inset-0 z-50 flex items-start justify-center pt-20 px-4 bg-canvas/80 backdrop-blur-md"
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className="w-full max-w-2xl rounded-panel ember-glass overflow-hidden"
      >
        <div className="flex items-center gap-3 px-5 py-3.5 border-b border-rim">
          <button
            type="button"
            onClick={() =>
              openPalette(paletteMode === "ai" ? "search" : "ai", query)
            }
            aria-label="Toggle Ask AI mode"
            className={`w-8 h-8 rounded-full flex items-center justify-center shrink-0 transition-colors ${
              paletteMode === "ai"
                ? "bg-accent text-accent-ink shadow-amber"
                : "ember-glass text-text-md hover:text-text-hi"
            }`}
          >
            {paletteMode === "ai" ? (
              <Sparkles className="w-4 h-4" strokeWidth={1.8} aria-hidden="true" />
            ) : (
              <Search className="w-4 h-4" strokeWidth={1.6} aria-hidden="true" />
            )}
          </button>

          <input
            ref={inputRef}
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === "Enter" && filteredNotes.length > 0 && paletteMode === "search") {
                e.preventDefault();
                openNote(filteredNotes[0].id);
              }
            }}
            placeholder={
              paletteMode === "ai"
                ? "Ask your notes anything..."
                : "Search notes, tasks, screens, or switch to Ask AI..."
            }
            className="flex-1 bg-transparent font-sans text-ui-14 text-text-hi placeholder:text-text-md focus:outline-none"
          />

          <div className="flex items-center gap-1.5">
            <button
              type="button"
              onClick={() =>
                openPalette(paletteMode === "ai" ? "search" : "ai", query)
              }
              className={`px-2.5 py-1 rounded-pill font-sans text-ui-12 font-medium border transition-colors ${
                paletteMode === "ai"
                  ? "bg-accent-soft border-accent-30 text-accent"
                  : "border-rim text-text-md hover:text-text-hi"
              }`}
            >
              Ask AI
            </button>
            <kbd className="px-2 py-0.5 rounded-pill border border-rim font-sans text-ui-11 text-text-md">
              ESC
            </kbd>
          </div>
        </div>

        <div className="p-4 max-h-[62vh] overflow-y-auto flex flex-col gap-4">
          {paletteMode === "ai" ? (
            <div
              className="p-4 rounded-inner border border-accent-30 flex flex-col gap-3"
              style={{
                background:
                  "linear-gradient(145deg, rgba(245, 158, 11, 0.14) 0%, rgba(22, 13, 14, 0.85) 100%)",
              }}
            >
              <div className="flex items-center gap-2">
                <span className="w-5 h-5 rounded-full bg-accent text-accent-ink flex items-center justify-center">
                  <Sparkles className="w-3 h-3" strokeWidth={2} aria-hidden="true" />
                </span>
                <span className="font-sans text-ui-12 font-semibold text-accent">
                  Habotix Synthesis
                </span>
              </div>
              <p className="font-sans text-ui-14 text-text-hi leading-relaxed">
                {query.trim()
                  ? `Across your 2026 notes, "${query.trim()}" connects directly to your smoked-glass design system and spatial recall research, keeping signal noise low and routing voice captures into Friday's sprint.`
                  : "Your focus peaks between 09:00 and 11:00 (94% avg), driven by deep synthesis across your pinned notes and 12-day writing streak."}
              </p>
              <div className="flex flex-wrap items-center gap-2 pt-1">
                <span className="font-sans text-ui-12 text-text-md">
                  Cited notes:
                </span>
                {notes.slice(0, 3).map((n) => (
                  <button
                    key={n.id}
                    type="button"
                    onClick={() => openNote(n.id)}
                    className="inline-flex items-center gap-1 px-2.5 py-1 rounded-pill bg-accent-soft border border-accent-30 font-sans text-ui-12 text-accent hover:bg-accent hover:text-accent-ink transition-colors"
                  >
                    [[{n.title}]]
                  </button>
                ))}
              </div>
            </div>
          ) : null}

          <div className="flex flex-col gap-1">
            <span className="px-2 py-1 font-sans text-ui-11 uppercase tracking-[0.08em] text-text-md">
              Notes
            </span>
            {filteredNotes.map((note) => (
              <button
                key={note.id}
                type="button"
                onClick={() => openNote(note.id)}
                className="w-full flex items-center justify-between gap-3 px-3 py-2 rounded-inner hover:bg-glass-hover text-left transition-colors"
              >
                <div className="flex items-center gap-3 min-w-0">
                  <FileText className="w-4 h-4 text-accent shrink-0" strokeWidth={1.6} aria-hidden="true" />
                  <span className="font-serif text-ui-15 text-text-hi truncate">
                    {note.title}
                  </span>
                  <span className="font-sans text-ui-12 text-text-md truncate hidden sm:inline">
                    {note.tags.join(" ")}
                  </span>
                </div>
                <ArrowRight className="w-3.5 h-3.5 text-text-md shrink-0" strokeWidth={1.6} aria-hidden="true" />
              </button>
            ))}
          </div>

          <div className="flex flex-col gap-1">
            <span className="px-2 py-1 font-sans text-ui-11 uppercase tracking-[0.08em] text-text-md">
              Tasks
            </span>
            {filteredTasks.map((task) => (
              <button
                key={task.id}
                type="button"
                onClick={() => {
                  closePalette();
                  router.push("/tasks");
                }}
                className="w-full flex items-center justify-between gap-3 px-3 py-2 rounded-inner hover:bg-glass-hover text-left transition-colors"
              >
                <div className="flex items-center gap-3 min-w-0">
                  <CheckSquare className="w-4 h-4 text-text-md shrink-0" strokeWidth={1.6} aria-hidden="true" />
                  <span className="font-sans text-ui-14 text-text-hi truncate">
                    {task.title}
                  </span>
                </div>
                <span className="font-sans text-ui-12 text-text-md shrink-0">
                  {task.status}
                </span>
              </button>
            ))}
          </div>

          <div className="flex flex-col gap-1">
            <span className="px-2 py-1 font-sans text-ui-11 uppercase tracking-[0.08em] text-text-md">
              Screens
            </span>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-1">
              {filteredScreens.map((screen) => {
                const Icon = screen.icon;
                return (
                  <button
                    key={screen.href}
                    type="button"
                    onClick={() => {
                      closePalette();
                      router.push(screen.href);
                    }}
                    className="flex items-center gap-2.5 px-3 py-2 rounded-inner hover:bg-glass-hover text-left transition-colors"
                  >
                    <Icon className="w-4 h-4 text-text-md shrink-0" strokeWidth={1.6} aria-hidden="true" />
                    <span className="font-sans text-ui-13 text-text-hi">
                      {screen.label}
                    </span>
                  </button>
                );
              })}
            </div>
          </div>
        </div>

        <div className="px-5 py-2.5 border-t border-rim flex items-center justify-between font-sans text-ui-12 text-text-md">
          <div className="flex items-center gap-4">
            <span>↑↓ Navigate</span>
            <span>↵ Open</span>
            <span>ESC Close</span>
          </div>
          <span>Cmd+K</span>
        </div>
      </div>
    </div>
  );
}
