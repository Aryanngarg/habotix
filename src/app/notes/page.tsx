"use client";

import { useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import {
  AlertCircle,
  Check,
  ChevronLeft,
  Code2,
  FileText,
  Globe,
  Heading,
  Image as ImageIcon,
  Link2,
  ListTodo,
  MoreHorizontal,
  Sparkles,
  Table2,
  type LucideIcon,
} from "lucide-react";
import { useLumen } from "@/components/lumen/LumenContext";
import {
  MatchBadge,
  SegmentedControl,
  TagChip,
} from "@/components/lumen/LumenPrimitives";
import type { NoteBlock, NoteBlockType } from "@/lib/lumen-data";

type EditorTab = "summary" | "transcript" | "linked";

const SLASH_COMMANDS: {
  type: NoteBlockType;
  label: string;
  hint: string;
  icon: LucideIcon;
  defaultContent: string;
}[] = [
  { type: "text", label: "Text", hint: "Plain paragraph", icon: FileText, defaultContent: "New paragraph block..." },
  { type: "heading", label: "Heading", hint: "Editorial serif heading", icon: Heading, defaultContent: "Section Heading" },
  { type: "todo", label: "Todo", hint: "Actionable checklist item", icon: ListTodo, defaultContent: "New action item" },
  { type: "table", label: "Table", hint: "Minimal hairline table", icon: Table2, defaultContent: "Metric | Target | Status" },
  { type: "callout", label: "Callout", hint: "Warm Gold callout", icon: AlertCircle, defaultContent: "Key principle to remember..." },
  { type: "code", label: "Code", hint: "Monospace snippet", icon: Code2, defaultContent: "const habotix = { accent: '#E4E4E7' };" },
  { type: "embed", label: "Embed", hint: "External reference card", icon: Globe, defaultContent: "https://habotix.local/research/spatial-recall" },
  { type: "image", label: "Image", hint: "Red grain cover block", icon: ImageIcon, defaultContent: "Ember cover artwork" },
  { type: "link", label: "Link note", hint: "Insert [[wiki-link]]", icon: Link2, defaultContent: "See [[Reading Notes]] for related context." },
];

export default function NotesPage() {
  const router = useRouter();
  const {
    notes,
    activeNoteId,
    setActiveNoteId,
    updateNoteBlocks,
    showToast,
  } = useLumen();

  const [activeTab, setActiveTab] = useState<EditorTab>("summary");
  const [slashOpen, setSlashOpen] = useState(false);
  const [slashFilter, setSlashFilter] = useState("");
  const [composerValue, setComposerValue] = useState("");
  const [menuOpen, setMenuOpen] = useState(false);

  const activeNote = useMemo(
    () => notes.find((n) => n.id === activeNoteId) ?? notes[0] ?? null,
    [notes, activeNoteId]
  );

  const relatedNote = useMemo(
    () =>
      activeNote
        ? notes.find((n) => n.id !== activeNote.id) ?? null
        : null,
    [notes, activeNote]
  );

  if (!activeNote) {
    return (
      <div className="min-h-[60vh] flex items-center justify-center">
        <div className="rounded-panel ember-glass p-8 max-w-md text-center flex flex-col items-center gap-3">
          <h1 className="font-serif text-display-32 text-text-hi">
            No notes <span className="italic text-accent">yet</span>
          </h1>
          <p className="font-sans text-ui-13 text-text-md">
            Start on Home to dictate or type a command, or create a new note here.
          </p>
          <button
            type="button"
            onClick={() => router.push("/")}
            className="mt-2 px-5 py-2.5 rounded-pill bg-accent text-accent-ink font-sans text-ui-13 font-semibold shadow-amber"
          >
            Go to Home AI
          </button>
        </div>
      </div>
    );
  }

  const renderInlineWikiLinks = (text: string) => {
    const parts = text.split(/(\[\[[^\]]+\]\])/g);
    return parts.map((part, idx) => {
      const match = part.match(/^\[\[([^\]]+)\]\]$/);
      if (!match) return <span key={idx}>{part}</span>;
      const targetTitle = match[1];
      const found = notes.find(
        (n) => n.title.toLowerCase() === targetTitle.toLowerCase()
      );
      return (
        <button
          key={idx}
          type="button"
          onClick={() => {
            if (found) {
              setActiveNoteId(found.id);
              showToast(`Opened ${found.title}`);
            } else {
              showToast(`Linked ${targetTitle}`);
            }
          }}
          className="inline-flex items-center px-1.5 py-0.5 mx-0.5 rounded bg-accent-soft text-accent underline decoration-accent/70 underline-offset-2 font-sans text-ui-13 hover:bg-accent hover:text-accent-ink transition-colors"
        >
          [[{targetTitle}]]
        </button>
      );
    });
  };

  const filteredSlash = SLASH_COMMANDS.filter((c) =>
    c.label.toLowerCase().includes(slashFilter)
  );

  const insertBlock = (cmd: (typeof SLASH_COMMANDS)[number]) => {
    const nextBlock: NoteBlock = {
      id: `blk-${Date.now()}`,
      type: cmd.type,
      content: cmd.defaultContent,
      checked: cmd.type === "todo" ? false : undefined,
    };
    updateNoteBlocks(activeNote.id, [...activeNote.blocks, nextBlock]);
    setSlashOpen(false);
    setSlashFilter("");
    setComposerValue("");
    showToast(`Inserted ${cmd.label} into ${activeNote.title}`);
  };

  const toggleTodo = (blockId: string) => {
    const updated = activeNote.blocks.map((b) =>
      b.id === blockId ? { ...b, checked: !b.checked } : b
    );
    updateNoteBlocks(activeNote.id, updated);
  };

  const handleComposerChange = (val: string) => {
    setComposerValue(val);
    if (val.startsWith("/")) {
      setSlashOpen(true);
      setSlashFilter(val.slice(1).toLowerCase());
    } else {
      setSlashOpen(false);
      setSlashFilter("");
    }
  };

  const handleComposerSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!composerValue.trim()) return;
    if (composerValue.startsWith("/")) {
      const first = filteredSlash[0];
      if (first) insertBlock(first);
      return;
    }
    const nextBlock: NoteBlock = {
      id: `blk-${Date.now()}`,
      type: "text",
      content: composerValue.trim(),
    };
    updateNoteBlocks(activeNote.id, [...activeNote.blocks, nextBlock]);
    setComposerValue("");
    showToast(`Saved to ${activeNote.title}`);
  };

  return (
    <div className="flex flex-col gap-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-3">
          <button
            type="button"
            onClick={() => router.push("/")}
            aria-label="Back to Dashboard"
            className="w-10 h-10 rounded-full ember-glass hover:border-rim-active flex items-center justify-center text-text-md hover:text-text-hi transition-colors"
          >
            <ChevronLeft className="w-4 h-4" strokeWidth={1.6} aria-hidden="true" />
          </button>

          <select
            value={activeNote.id}
            onChange={(e) => setActiveNoteId(e.target.value)}
            aria-label="Switch active note"
            className="h-10 px-4 rounded-pill ember-glass font-sans text-ui-13 text-text-hi focus:outline-none cursor-pointer"
          >
            {notes.map((n) => (
              <option key={n.id} value={n.id} className="bg-canvas">
                {n.title}
              </option>
            ))}
          </select>
        </div>

        <SegmentedControl
          ariaLabel="Note view tabs"
          value={activeTab}
          onChange={setActiveTab}
          options={[
            { id: "summary", label: "Summary" },
            { id: "transcript", label: "Transcript" },
            { id: "linked", label: "Linked" },
          ]}
        />

        <div className="relative">
          <button
            type="button"
            onClick={() => setMenuOpen((p) => !p)}
            aria-label="Note actions"
            className="w-10 h-10 rounded-full ember-glass hover:border-rim-active flex items-center justify-center text-text-md hover:text-text-hi"
          >
            <MoreHorizontal className="w-4 h-4" strokeWidth={1.6} aria-hidden="true" />
          </button>
          {menuOpen && (
            <div className="absolute right-0 top-12 w-48 rounded-inner ember-glass p-1.5 z-30 flex flex-col gap-1">
              <button
                type="button"
                onClick={() => {
                  setMenuOpen(false);
                  showToast(`Saved to ${activeNote.title}`);
                }}
                className="px-3 py-2 rounded-lg text-left font-sans text-ui-13 text-text-hi hover:bg-glass-hover"
              >
                Save snapshot
              </button>
              <button
                type="button"
                onClick={() => {
                  setMenuOpen(false);
                  router.push("/graph");
                }}
                className="px-3 py-2 rounded-lg text-left font-sans text-ui-13 text-text-hi hover:bg-glass-hover"
              >
                Open in Graph View
              </button>
            </div>
          )}
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
        <div className="lg:col-span-8 rounded-panel ember-glass p-6 sm:p-8 flex flex-col gap-6">
          <div className="flex flex-wrap items-center gap-2">
            <span className="px-2.5 py-1 rounded-pill border border-rim font-sans text-ui-12 text-text-md tabular-nums">
              {activeNote.date}
            </span>
            <span className="px-2.5 py-1 rounded-pill border border-rim font-sans text-ui-12 text-text-md tabular-nums">
              {activeNote.time}
            </span>
            <span className="px-2.5 py-1 rounded-pill border border-rim font-sans text-ui-12 text-text-md tabular-nums">
              {activeNote.wordCount} words
            </span>
            {activeNote.tags.map((tag) => (
              <TagChip key={tag} tag={tag} />
            ))}
          </div>

          <h1 className="font-serif text-display-32 sm:text-display-44 text-text-hi">
            {activeNote.title}
          </h1>

          {activeTab === "summary" ? (
            <div className="max-w-[760px] flex flex-col gap-4">
              {activeNote.blocks.map((block) => {
                if (block.type === "heading") {
                  return (
                    <h2
                      key={block.id}
                      className="font-serif text-display-24 text-text-hi pt-2"
                    >
                      {block.content}
                    </h2>
                  );
                }
                if (block.type === "callout") {
                  return (
                    <div
                      key={block.id}
                      className="p-4 rounded-inner border font-sans text-ui-14 text-text-hi"
                      style={{
                        backgroundColor: "var(--tag-gold-bg)",
                        borderColor: "rgba(251, 191, 36, 0.28)",
                      }}
                    >
                      {renderInlineWikiLinks(block.content)}
                    </div>
                  );
                }
                if (block.type === "todo") {
                  return (
                    <button
                      key={block.id}
                      type="button"
                      onClick={() => toggleTodo(block.id)}
                      className="flex items-start gap-3 text-left py-1"
                    >
                      <span
                        className={`mt-0.5 w-4 h-4 rounded border flex items-center justify-center shrink-0 ${
                          block.checked
                            ? "bg-accent border-accent text-accent-ink"
                            : "border-rim-active"
                        }`}
                      >
                        {block.checked ? (
                          <Check className="w-3 h-3" strokeWidth={2.2} aria-hidden="true" />
                        ) : null}
                      </span>
                      <span
                        className={`font-sans text-ui-15 ${
                          block.checked ? "line-through text-text-md" : "text-text-hi"
                        }`}
                      >
                        {renderInlineWikiLinks(block.content)}
                      </span>
                    </button>
                  );
                }
                if (block.type === "code") {
                  return (
                    <pre
                      key={block.id}
                      className="p-4 rounded-inner bg-canvas/90 border border-rim font-mono text-ui-12 text-text-md overflow-x-auto"
                    >
                      {block.content}
                    </pre>
                  );
                }
                if (block.type === "image") {
                  return (
                    <div
                      key={block.id}
                      className="h-36 rounded-inner ember-cover-fire border border-rim p-4 flex items-end"
                    >
                      <span className="font-sans text-ui-12 text-text-hi">
                        {block.content}
                      </span>
                    </div>
                  );
                }
                return (
                  <p
                    key={block.id}
                    className="font-sans text-ui-15 text-text-hi"
                  >
                    {renderInlineWikiLinks(block.content)}
                  </p>
                );
              })}

              <div className="relative pt-3 border-t border-rim">
                <form onSubmit={handleComposerSubmit} className="flex gap-2">
                  <input
                    type="text"
                    value={composerValue}
                    onChange={(e) => handleComposerChange(e.target.value)}
                    placeholder='Type "/" for blocks (text, heading, todo, table, callout, code, image, link note)...'
                    className="flex-1 h-12 px-4 rounded-inner bg-canvas/60 border border-rim font-sans text-ui-14 text-text-hi placeholder:text-text-md focus:outline-none focus:ring-2 focus:ring-accent/60"
                  />
                  <button
                    type="submit"
                    className="px-5 h-12 rounded-pill bg-accent text-accent-ink font-sans text-ui-13 font-semibold shadow-amber"
                  >
                    Add
                  </button>
                </form>

                {slashOpen && (
                  <div className="absolute left-0 bottom-14 w-80 rounded-panel ember-glass p-2 z-30 flex flex-col gap-1">
                    <span className="px-3 py-1 font-sans text-ui-11 uppercase tracking-[0.08em] text-text-md">
                      Insert block
                    </span>
                    {filteredSlash.map((cmd) => {
                      const Icon = cmd.icon;
                      return (
                        <button
                          key={cmd.type}
                          type="button"
                          onClick={() => insertBlock(cmd)}
                          className="w-full flex items-center gap-3 px-3 py-2 rounded-inner hover:bg-glass-hover text-left transition-colors"
                        >
                          <Icon className="w-4 h-4 text-accent shrink-0" strokeWidth={1.6} />
                          <div>
                            <div className="font-sans text-ui-13 font-medium text-text-hi">
                              {cmd.label}
                            </div>
                            <div className="font-sans text-ui-12 text-text-md">
                              {cmd.hint}
                            </div>
                          </div>
                        </button>
                      );
                    })}
                  </div>
                )}
              </div>
            </div>
          ) : activeTab === "transcript" ? (
            <div className="flex flex-col gap-3">
              {activeNote.transcript.length === 0 ? (
                <p className="font-sans text-ui-14 text-text-md">
                  No voice transcript attached yet. Use the amber mic button in the dock to capture one.
                </p>
              ) : (
                activeNote.transcript.map((line) => (
                  <div
                    key={line.id}
                    className="p-4 rounded-inner bg-canvas/50 border border-rim flex items-start gap-3"
                  >
                    <span className="w-7 h-7 rounded-full bg-glass-hover border border-rim flex items-center justify-center font-sans text-[11px] text-text-hi shrink-0">
                      {line.initials}
                    </span>
                    <div className="flex-1">
                      <div className="flex justify-between font-sans text-ui-12 text-text-md mb-1">
                        <span>{line.speaker}</span>
                        <span className="tabular-nums">{line.time}</span>
                      </div>
                      <p className="font-sans text-ui-14 text-text-hi">{line.text}</p>
                    </div>
                  </div>
                ))
              )}
            </div>
          ) : (
            <div className="flex flex-col gap-3">
              <p className="font-sans text-ui-13 text-text-md">
                Notes referencing {activeNote.title}:
              </p>
              {activeNote.backlinks.map((title) => {
                const target = notes.find((n) => n.title === title);
                return (
                  <button
                    key={title}
                    type="button"
                    onClick={() => target && setActiveNoteId(target.id)}
                    className="p-4 rounded-inner ember-glass-interactive text-left flex items-center justify-between"
                  >
                    <span className="font-serif text-display-24 text-text-hi">
                      {title}
                    </span>
                    <span className="font-sans text-ui-12 text-accent">Open →</span>
                  </button>
                );
              })}
            </div>
          )}
        </div>

        <aside className="lg:col-span-4 flex flex-col gap-4">
          <div
            className="rounded-panel border border-accent-30 p-5 flex flex-col gap-3"
            style={{
              background:
                "linear-gradient(145deg, rgba(228, 228, 231, 0.12) 0%, rgba(12, 12, 15, 0.86) 100%)",
            }}
          >
            <div className="flex items-center gap-2">
              <span className="w-6 h-6 rounded-full bg-accent text-accent-ink flex items-center justify-center">
                <Sparkles className="w-3.5 h-3.5" strokeWidth={1.8} aria-hidden="true" />
              </span>
              <h2 className="font-sans text-ui-14 font-semibold text-accent">
                AI summary
              </h2>
            </div>
            <p className="font-sans text-ui-13 text-text-hi leading-relaxed">
              {activeNote.aiSummary}
            </p>
          </div>

          <div className="rounded-panel ember-glass p-5 flex flex-col gap-3">
            <h2 className="font-sans text-ui-11 uppercase tracking-[0.08em] text-text-md">
              Backlinks ({activeNote.backlinks.length})
            </h2>
            <div className="flex flex-col gap-2">
              {activeNote.backlinks.map((title) => {
                const target = notes.find((n) => n.title === title);
                return (
                  <button
                    key={title}
                    type="button"
                    onClick={() => target && setActiveNoteId(target.id)}
                    className="p-3 rounded-inner bg-canvas/45 border border-rim hover:border-rim-active hover:bg-glass-hover text-left transition-colors"
                  >
                    <div className="font-serif text-display-24 text-text-hi">{title}</div>
                    <div className="font-sans text-ui-12 text-text-md">
                      Referenced in {activeNote.folder}
                    </div>
                  </button>
                );
              })}
            </div>
          </div>

          {relatedNote ? (
            <div className="rounded-panel ember-glass p-5 flex flex-col gap-3">
              <span className="font-sans text-ui-11 uppercase tracking-[0.08em] text-text-md">
                Related note
              </span>
              <MatchBadge
                score={relatedNote.matchScore ?? 96}
                sharedText={`shares: ${(relatedNote.sharedTags ?? ["#design", "#research"]).join(", ")}`}
              />
              <button
                type="button"
                onClick={() => setActiveNoteId(relatedNote.id)}
                className="text-left pt-1 group"
              >
                <div className="font-serif text-display-24 text-text-hi group-hover:text-accent transition-colors">
                  {relatedNote.title}
                </div>
                <p className="font-sans text-ui-12 text-text-md line-clamp-2">
                  {relatedNote.preview}
                </p>
              </button>
            </div>
          ) : null}
        </aside>
      </div>
    </div>
  );
}
