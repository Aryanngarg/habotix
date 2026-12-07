"use client";

import { useMemo, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import {
  ArrowRight,
  ArrowUpRight,
  Bell,
  Bold,
  Check,
  Code2,
  Flame,
  Heading1,
  Heading2,
  Italic,
  Link2,
  List,
  ListTodo,
  Plus,
  Quote,
  Search,
  Sparkles,
  Table2,
  Underline,
  Image as ImageIcon,
  FileText,
  AlertCircle,
} from "lucide-react";
import { useLumen } from "@/components/lumen/LumenContext";
import { MatchBadge, TagChip } from "@/components/lumen/LumenPrimitives";
import type { NoteBlock, NoteBlockType } from "@/lib/lumen-data";

interface MiniNode {
  id: string;
  label: string;
  x: number;
  y: number;
  color: string;
  hub?: boolean;
}

const INITIAL_MINI_NODES: MiniNode[] = [
  { id: "dilemma", label: "Intersection", x: 155, y: 105, color: "#F59E0B", hub: true },
  { id: "cherry", label: "Cherry Blossom", x: 64, y: 52, color: "#34D399" },
  { id: "reading", label: "Reading Notes", x: 248, y: 48, color: "#FBBF24" },
  { id: "voice", label: "Voice Flow", x: 56, y: 158, color: "#C084FC" },
  { id: "graph", label: "Spatial Graph", x: 246, y: 162, color: "#FB7185" },
];

const MINI_EDGES = [
  ["dilemma", "cherry"],
  ["dilemma", "reading"],
  ["dilemma", "voice"],
  ["dilemma", "graph"],
  ["reading", "graph"],
];

const SLASH_MENU: {
  type: NoteBlockType;
  label: string;
  icon: typeof FileText;
  content: string;
}[] = [
  { type: "text", label: "Text", icon: FileText, content: "New reflection paragraph..." },
  { type: "heading", label: "Heading", icon: Heading2, content: "Emerging Synthesis" },
  { type: "todo", label: "Todo", icon: ListTodo, content: "Follow up on [[Reading Notes]]" },
  { type: "table", label: "Table", icon: Table2, content: "Signal | Weight | Status" },
  { type: "callout", label: "Callout", icon: AlertCircle, content: "Amber stays under 12% of every canvas." },
  { type: "code", label: "Code", icon: Code2, content: "const rim = 'rgba(255,168,130,0.14)';" },
  { type: "image", label: "Image", icon: ImageIcon, content: "Ember cover artwork" },
  { type: "link", label: "Link note", icon: Link2, content: "Connected to [[Cherry Blossom]]" },
];

export default function HeroDashboardPage() {
  const router = useRouter();
  const {
    notes,
    activeNoteId,
    setActiveNoteId,
    addNote,
    updateNoteBlocks,
    tasks,
    moveTaskStatus,
    openPalette,
    showToast,
  } = useLumen();

  const [askQuery, setAskQuery] = useState("");
  const [notifOpen, setNotifOpen] = useState(false);
  const [composer, setComposer] = useState("");
  const [slashOpen, setSlashOpen] = useState(false);

  // Mini Knowledge Graph drag + hover state
  const [miniNodes, setMiniNodes] = useState<MiniNode[]>(INITIAL_MINI_NODES);
  const [draggingNodeId, setDraggingNodeId] = useState<string | null>(null);
  const [hoveredNode, setHoveredNode] = useState<MiniNode | null>(null);
  const svgRef = useRef<SVGSVGElement>(null);

  const activeNote = useMemo(
    () => notes.find((n) => n.id === activeNoteId) ?? notes[0],
    [notes, activeNoteId]
  );

  const todayTasks = tasks.slice(0, 3);

  const handleNewNote = () => {
    const created = addNote({
      title: `Field Note ${notes.length + 1}`,
      folder: "Research",
      tags: ["#Think", "#Draft"],
    });
    setActiveNoteId(created.id);
  };

  const handleComposerChange = (val: string) => {
    setComposer(val);
    setSlashOpen(val.startsWith("/"));
  };

  const insertBlock = (type: NoteBlockType, content: string) => {
    const block: NoteBlock = {
      id: `blk-${Date.now()}`,
      type,
      content,
      checked: type === "todo" ? false : undefined,
    };
    updateNoteBlocks(activeNote.id, [...activeNote.blocks, block]);
    setComposer("");
    setSlashOpen(false);
    showToast(`Saved to ${activeNote.title}`);
  };

  const handleSvgPointerMove = (e: React.PointerEvent<SVGSVGElement>) => {
    if (!draggingNodeId || !svgRef.current) return;
    const rect = svgRef.current.getBoundingClientRect();
    const x = Math.max(24, Math.min(286, ((e.clientX - rect.left) / rect.width) * 310));
    const y = Math.max(24, Math.min(186, ((e.clientY - rect.top) / rect.height) * 210));
    setMiniNodes((prev) =>
      prev.map((n) => (n.id === draggingNodeId ? { ...n, x, y } : n))
    );
  };

  const miniNodeMap = useMemo(
    () => new Map(miniNodes.map((n) => [n.id, n])),
    [miniNodes]
  );

  const renderWikiText = (text: string) => {
    const parts = text.split(/(\[\[[^\]]+\]\])/g);
    return parts.map((part, idx) => {
      const m = part.match(/^\[\[([^\]]+)\]\]$/);
      if (!m) return <span key={idx}>{part}</span>;
      return (
        <button
          key={idx}
          type="button"
          onClick={() => {
            const match = notes.find(
              (n) => n.title.toLowerCase() === m[1].toLowerCase()
            );
            if (match) setActiveNoteId(match.id);
            showToast(`Opened [[${m[1]}]]`);
          }}
          className="inline-flex items-center px-1.5 py-0.5 mx-0.5 rounded bg-accent-soft text-accent underline decoration-accent/70 underline-offset-2 font-sans text-ui-13 hover:bg-accent hover:text-accent-ink transition-colors"
        >
          [[{m[1]}]]
        </button>
      );
    });
  };

  return (
    <div className="flex flex-col gap-5">
      {/* Top Workspace Bar */}
      <header className="flex flex-wrap items-center justify-between gap-4">
        <div className="flex flex-col gap-0.5">
          <span className="font-sans text-ui-11 uppercase tracking-[0.08em] text-text-md">
            Monday · Dec 7, 2026
          </span>
          <h1 className="font-serif text-display-32 sm:text-display-46 text-text-hi">
            Good evening, <span className="italic text-accent">Noa</span>
          </h1>
        </div>

        <div className="flex flex-wrap items-center gap-2.5 relative">
          <button
            type="button"
            onClick={() => openPalette("search")}
            className="h-11 px-4 rounded-pill ember-glass hover:border-rim-active flex items-center gap-3 text-text-md hover:text-text-hi transition-colors"
          >
            <Search className="w-4 h-4" strokeWidth={1.6} aria-hidden="true" />
            <span className="font-sans text-ui-13 hidden sm:inline">
              Search or Ask AI...
            </span>
            <kbd className="px-2 py-0.5 rounded-pill border border-rim font-sans text-ui-11 text-text-md">
              Cmd+K
            </kbd>
          </button>

          <button
            type="button"
            onClick={handleNewNote}
            className="h-11 px-5 rounded-pill bg-accent text-accent-ink font-sans text-ui-13 font-semibold shadow-amber inline-flex items-center gap-1.5 hover:opacity-95 transition-opacity"
          >
            <Plus className="w-4 h-4" strokeWidth={2} aria-hidden="true" />
            <span>New Note</span>
          </button>

          <button
            type="button"
            onClick={() => setNotifOpen((p) => !p)}
            aria-label="Notifications"
            className="relative w-11 h-11 rounded-full ember-glass hover:border-rim-active flex items-center justify-center text-text-md hover:text-text-hi transition-colors"
          >
            <Bell className="w-4 h-4" strokeWidth={1.6} aria-hidden="true" />
            <span
              aria-hidden="true"
              className="absolute top-3 right-3 w-2 h-2 rounded-full bg-rose-deep"
            />
          </button>

          {notifOpen && (
            <div className="absolute right-0 top-14 w-72 rounded-panel ember-glass p-4 z-30 flex flex-col gap-2">
              <span className="font-sans text-ui-11 uppercase tracking-[0.08em] text-text-md">
                Activity
              </span>
              <div className="p-2.5 rounded-inner bg-glass-hover/60 border border-rim font-sans text-ui-12 text-text-hi">
                Cherry Blossom matched 96% with Reading Notes.
              </div>
              <div className="p-2.5 rounded-inner bg-glass-hover/60 border border-rim font-sans text-ui-12 text-text-hi">
                Deep 50m Focus block scheduled at 18:30.
              </div>
            </div>
          )}
        </div>
      </header>

      {/* Mobile Ask AI Pill */}
      <form
        onSubmit={(e) => {
          e.preventDefault();
          openPalette("ai", askQuery);
        }}
        className="lg:hidden h-12 px-2.5 rounded-pill ember-glass flex items-center gap-2.5 focus-within:ring-2 focus-within:ring-accent/60"
      >
        <span className="w-8 h-8 rounded-full bg-accent text-accent-ink flex items-center justify-center shrink-0">
          <Sparkles className="w-4 h-4" strokeWidth={1.8} aria-hidden="true" />
        </span>
        <input
          type="text"
          value={askQuery}
          onChange={(e) => setAskQuery(e.target.value)}
          placeholder="Ask your notes anything..."
          className="flex-1 bg-transparent font-sans text-ui-13 text-text-hi placeholder:text-text-md focus:outline-none"
        />
        <button
          type="submit"
          aria-label="Ask AI"
          className="w-8 h-8 rounded-full bg-glass-hover border border-rim flex items-center justify-center text-text-hi"
        >
          <ArrowRight className="w-4 h-4" strokeWidth={1.6} />
        </button>
      </form>

      {/* Hero Grid: Center Workspace + Right Column (340px) */}
      <div className="grid grid-cols-1 xl:grid-cols-12 gap-5 items-start">
        {/* CENTER WORKSPACE */}
        <div className="xl:col-span-8 flex flex-col gap-5 min-w-0">
          {/* Widgets Row: Today Focus | Writing Streak | Recent Tags */}
          <div className="grid grid-cols-1 md:grid-cols-12 gap-4 items-stretch">
            <div className="md:col-span-6 rounded-panel ember-glass p-4 flex flex-col gap-2.5">
              <div className="flex items-center justify-between">
                <span className="font-sans text-ui-11 uppercase tracking-[0.08em] text-text-md">
                  Today Focus
                </span>
                <button
                  type="button"
                  onClick={() => router.push("/tasks")}
                  className="font-sans text-ui-12 text-accent hover:underline"
                >
                  All tasks
                </button>
              </div>
              <div className="flex flex-col gap-1.5">
                {todayTasks.map((task) => {
                  const done = task.status === "Completed";
                  return (
                    <button
                      key={task.id}
                      type="button"
                      onClick={() =>
                        moveTaskStatus(task.id, done ? "In progress" : "Completed")
                      }
                      className="flex items-center gap-2.5 text-left py-1 hover:text-text-hi transition-colors"
                    >
                      <span
                        className={`w-4 h-4 rounded border flex items-center justify-center shrink-0 ${
                          done
                            ? "bg-accent border-accent text-accent-ink"
                            : "border-rim-active"
                        }`}
                      >
                        {done ? <Check className="w-3 h-3" strokeWidth={2.2} /> : null}
                      </span>
                      <span
                        className={`font-sans text-ui-13 truncate ${
                          done ? "line-through text-text-md" : "text-text-hi"
                        }`}
                      >
                        {task.title}
                      </span>
                    </button>
                  );
                })}
              </div>
            </div>

            <div className="md:col-span-3 rounded-panel ember-glass p-4 flex flex-col justify-between gap-2">
              <span className="font-sans text-ui-11 uppercase tracking-[0.08em] text-text-md">
                Writing Streak
              </span>
              <div className="flex items-baseline gap-1.5">
                <span className="font-serif text-display-32 text-text-hi tabular-nums">
                  12{" "}
                  <span className="italic text-accent">days</span>
                </span>
              </div>
              <span className="inline-flex items-center gap-1 font-sans text-ui-12 text-text-md">
                <Flame className="w-3.5 h-3.5 text-accent" strokeWidth={1.6} />
                +19% vs last mo
              </span>
            </div>

            <div className="md:col-span-3 rounded-panel ember-glass p-4 flex flex-col justify-between gap-2">
              <span className="font-sans text-ui-11 uppercase tracking-[0.08em] text-text-md">
                Recent Tags
              </span>
              <div className="flex flex-wrap gap-1.5">
                <TagChip tag="#Design" />
                <TagChip tag="#Think" />
                <TagChip tag="#Research" />
                <TagChip tag="#Draft" />
              </div>
            </div>
          </div>

          {/* Rich-Text Editor Panel (Largest Glass Card) */}
          <section
            aria-label="Rich-text note editor"
            className="rounded-panel ember-glass p-5 sm:p-7 flex flex-col gap-5"
          >
            {/* Formatting Toolbar */}
            <div className="flex flex-wrap items-center justify-between gap-3 pb-3 border-b border-rim">
              <div className="flex flex-wrap items-center gap-1 text-text-md">
                {[
                  { icon: Bold, label: "Bold" },
                  { icon: Italic, label: "Italic" },
                  { icon: Underline, label: "Underline" },
                  { icon: Heading1, label: "H1" },
                  { icon: Heading2, label: "H2" },
                  { icon: List, label: "List" },
                  { icon: ListTodo, label: "Todo" },
                  { icon: Quote, label: "Quote" },
                  { icon: Code2, label: "Code" },
                  { icon: Link2, label: "Wiki-link" },
                ].map((tool) => {
                  const Icon = tool.icon;
                  return (
                    <button
                      key={tool.label}
                      type="button"
                      onClick={() => showToast(`Applied ${tool.label}`)}
                      aria-label={tool.label}
                      className="w-8 h-8 rounded-inner hover:bg-glass-hover hover:text-text-hi flex items-center justify-center transition-colors"
                    >
                      <Icon className="w-4 h-4" strokeWidth={1.6} aria-hidden="true" />
                    </button>
                  );
                })}
              </div>

              <span className="font-sans text-ui-12 text-text-md tabular-nums">
                Saved · 1,204 words
              </span>
            </div>

            {/* Meta + Tag Chips */}
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="flex flex-wrap items-center gap-1.5">
                <TagChip tag="#Design" />
                <TagChip tag="#Think" />
                <TagChip tag="#Research" />
              </div>
              <span className="font-sans text-ui-12 text-text-md tabular-nums">
                Edited 18:20 · 7 min read
              </span>
            </div>

            {/* Editorial Note Content (max-width 760px) */}
            <article className="max-w-[760px] flex flex-col gap-4">
              <h2 className="font-serif text-display-32 sm:text-display-44 text-text-hi">
                Dilemma, the <span className="italic text-accent">Intersection</span>
              </h2>

              <p className="font-sans text-ui-15 text-text-hi">
                A calm workspace balances ambient voice capture with deliberate
                retrieval. When every note shares one smoked-glass canvas,{" "}
                {renderWikiText("[[Reading Notes]]")} and{" "}
                {renderWikiText("[[Cherry Blossom]]")} stay linked without
                nested folder fatigue.
              </p>

              <h3 className="font-serif text-display-24 text-text-hi pt-1">
                Signal discipline
              </h3>

              <div className="flex flex-col gap-2">
                {[
                  { text: "Audit copper rim opacity across nested panels", done: true },
                  { text: "Verify [[wiki-link]] hover previews in Graph", done: false },
                ].map((item, idx) => (
                  <div key={idx} className="flex items-center gap-2.5">
                    <span
                      className={`w-4 h-4 rounded border flex items-center justify-center shrink-0 ${
                        item.done
                          ? "bg-accent border-accent text-accent-ink"
                          : "border-rim-active"
                      }`}
                    >
                      {item.done ? <Check className="w-3 h-3" strokeWidth={2.2} /> : null}
                    </span>
                    <span
                      className={`font-sans text-ui-14 ${
                        item.done ? "line-through text-text-md" : "text-text-hi"
                      }`}
                    >
                      {renderWikiText(item.text)}
                    </span>
                  </div>
                ))}
              </div>

              {/* Warm Gold Callout */}
              <div
                className="p-4 rounded-inner border font-sans text-ui-14 text-text-hi"
                style={{
                  backgroundColor: "var(--tag-gold-bg)",
                  borderColor: "rgba(251, 191, 36, 0.28)",
                }}
              >
                <span className="font-semibold text-tag-gold">Principle: </span>
                Reserve glowing amber for primary actions, active selections, and
                the single italic word in display headlines.
              </div>

              {/* Serif Pull-Quote with 2px Amber Left Rule */}
              <blockquote className="pl-4 border-l-2 border-accent font-serif text-display-24 italic text-text-hi">
                “Dark glass quietness lets ideas surface before you search for them.”
              </blockquote>
            </article>

            {/* "/" Slash Block Menu Input */}
            <div className="relative pt-2 border-t border-rim">
              <form
                onSubmit={(e) => {
                  e.preventDefault();
                  if (!composer.trim()) return;
                  if (composer.startsWith("/")) {
                    insertBlock(SLASH_MENU[0].type, SLASH_MENU[0].content);
                  } else {
                    insertBlock("text", composer.trim());
                  }
                }}
                className="flex items-center gap-2"
              >
                <input
                  type="text"
                  value={composer}
                  onChange={(e) => handleComposerChange(e.target.value)}
                  placeholder='Type "/" for block menu (text, heading, todo, table, callout, code, image, link note)...'
                  className="flex-1 h-12 px-4 rounded-inner bg-canvas/60 border border-rim font-sans text-ui-13 text-text-hi placeholder:text-text-md focus:outline-none focus:ring-2 focus:ring-accent/60"
                />
                <button
                  type="submit"
                  className="h-12 px-4 rounded-pill bg-accent text-accent-ink font-sans text-ui-13 font-semibold"
                >
                  Save
                </button>
              </form>

              {slashOpen && (
                <div className="absolute left-0 bottom-14 w-72 rounded-panel ember-glass p-2 z-30 grid grid-cols-1 gap-1">
                  {SLASH_MENU.map((item) => {
                    const Icon = item.icon;
                    return (
                      <button
                        key={item.type}
                        type="button"
                        onClick={() => insertBlock(item.type, item.content)}
                        className="flex items-center gap-2.5 px-3 py-2 rounded-inner hover:bg-glass-hover text-left transition-colors"
                      >
                        <Icon className="w-4 h-4 text-accent" strokeWidth={1.6} />
                        <span className="font-sans text-ui-13 text-text-hi">
                          {item.label}
                        </span>
                      </button>
                    );
                  })}
                </div>
              )}
            </div>
          </section>

          {/* Cards-as-Canvas Masonry Grid */}
          <section aria-label="Note cards">
            <div className="flex items-center justify-between mb-3">
              <h2 className="font-serif text-display-24 text-text-hi">
                Recent <span className="italic text-accent">Cards</span>
              </h2>
              <button
                type="button"
                onClick={() => router.push("/notes")}
                className="font-sans text-ui-12 text-text-md hover:text-accent"
              >
                Open full editor →
              </button>
            </div>
            <div className="columns-2 gap-4 space-y-4">
              {notes.slice(0, 4).map((note) => (
                <article
                  key={note.id}
                  onClick={() => {
                    setActiveNoteId(note.id);
                    router.push("/notes");
                  }}
                  className={`break-inside-avoid rounded-panel ember-glass-interactive overflow-hidden cursor-pointer p-5 flex flex-col gap-3 ${
                    note.coverVariant ? "ember-cover-fire" : ""
                  }`}
                >
                  <div className="flex items-start justify-between gap-2">
                    <div className="flex flex-wrap gap-1.5">
                      {note.tags.map((t) => (
                        <TagChip key={t} tag={t} />
                      ))}
                    </div>
                    <ArrowUpRight className="w-4 h-4 text-text-md shrink-0" strokeWidth={1.6} />
                  </div>
                  <h3 className="font-serif text-display-24 text-text-hi">
                    {note.title}
                  </h3>
                  <p className="font-sans text-ui-12 text-text-md line-clamp-2">
                    {note.preview}
                  </p>
                </article>
              ))}
            </div>
          </section>
        </div>

        {/* RIGHT COLUMN (340px) */}
        <aside className="xl:col-span-4 flex flex-col gap-4 min-w-0">
          {/* Mini Interactive Knowledge Graph */}
          <div className="rounded-panel ember-glass p-5 flex flex-col gap-3 relative">
            <div className="flex items-center justify-between">
              <div>
                <h2 className="font-sans text-ui-13 font-semibold text-text-hi">
                  Knowledge Graph
                </h2>
                <span className="font-sans text-ui-11 text-text-md tabular-nums">
                  34 notes · 61 links
                </span>
              </div>
              <button
                type="button"
                onClick={() => router.push("/graph")}
                className="font-sans text-ui-12 text-accent hover:underline"
              >
                Open graph
              </button>
            </div>

            <div className="rounded-inner bg-canvas/55 border border-rim p-2 relative">
              <svg
                ref={svgRef}
                viewBox="0 0 310 210"
                className="w-full h-48 select-none"
                onPointerMove={handleSvgPointerMove}
                onPointerUp={() => setDraggingNodeId(null)}
                onPointerLeave={() => setDraggingNodeId(null)}
              >
                {MINI_EDGES.map(([sId, tId]) => {
                  const s = miniNodeMap.get(sId);
                  const t = miniNodeMap.get(tId);
                  if (!s || !t) return null;
                  return (
                    <line
                      key={`${sId}-${tId}`}
                      x1={s.x}
                      y1={s.y}
                      x2={t.x}
                      y2={t.y}
                      stroke="rgba(255, 168, 130, 0.24)"
                      strokeWidth={1}
                    />
                  );
                })}

                {miniNodes.map((node) => (
                  <g
                    key={node.id}
                    onPointerDown={() => setDraggingNodeId(node.id)}
                    onMouseEnter={() => setHoveredNode(node)}
                    onMouseLeave={() => setHoveredNode(null)}
                    className="cursor-grab active:cursor-grabbing"
                  >
                    {node.hub ? (
                      <circle
                        cx={node.x}
                        cy={node.y}
                        r={18}
                        fill="rgba(245, 158, 11, 0.18)"
                      />
                    ) : null}
                    <circle
                      cx={node.x}
                      cy={node.y}
                      r={node.hub ? 10 : 6}
                      fill={node.color}
                    />
                    <text
                      x={node.x}
                      y={node.y + (node.hub ? 22 : 16)}
                      textAnchor="middle"
                      fill="#B89F9A"
                      fontSize="10"
                    >
                      {node.label}
                    </text>
                  </g>
                ))}
              </svg>

              {hoveredNode ? (
                <div className="mt-2 p-2.5 rounded-inner bg-glass-hover border border-rim-active flex items-center justify-between">
                  <span className="font-serif text-ui-15 text-text-hi">
                    {hoveredNode.label}
                  </span>
                  <span className="font-sans text-ui-11 text-text-md">
                    Drag node
                  </span>
                </div>
              ) : null}
            </div>
          </div>

          {/* Backlinks & Related */}
          <div className="rounded-panel ember-glass p-5 flex flex-col gap-3">
            <span className="font-sans text-ui-11 uppercase tracking-[0.08em] text-text-md">
              Backlinks &amp; Related
            </span>
            {notes.slice(0, 2).map((note) => (
              <button
                key={note.id}
                type="button"
                onClick={() => {
                  setActiveNoteId(note.id);
                  router.push("/notes");
                }}
                className="p-3 rounded-inner bg-canvas/45 border border-rim hover:border-rim-active hover:bg-glass-hover text-left flex flex-col gap-2 transition-colors"
              >
                <div className="flex items-center justify-between gap-2">
                  <TagChip tag={note.tags[0] ?? "#Design"} />
                  <MatchBadge score={note.matchScore ?? 96} compact />
                </div>
                <span className="font-serif text-display-24 text-text-hi">
                  {note.title}
                </span>
              </button>
            ))}
          </div>

          {/* AI Summary Card */}
          <div
            className="rounded-panel border border-accent-30 p-5 flex flex-col gap-2.5"
            style={{
              background:
                "linear-gradient(145deg, rgba(245, 158, 11, 0.16) 0%, rgba(22, 13, 14, 0.82) 100%)",
            }}
          >
            <div className="flex items-center gap-2">
              <span className="w-6 h-6 rounded-full bg-accent text-accent-ink flex items-center justify-center">
                <Sparkles className="w-3.5 h-3.5" strokeWidth={1.8} aria-hidden="true" />
              </span>
              <span className="font-sans text-ui-13 font-semibold text-accent">
                AI Summary
              </span>
            </div>
            <p className="font-sans text-ui-13 text-text-hi leading-relaxed line-clamp-2">
              {activeNote.aiSummary}
            </p>
          </div>
        </aside>
      </div>
    </div>
  );
}
