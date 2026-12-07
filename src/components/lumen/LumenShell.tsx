"use client";

import { useState } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import {
  Bot,
  Calendar,
  CheckSquare,
  ChevronLeft,
  ChevronRight,
  FileText,
  Folder,
  Home,
  Mic,
  Network,
  Palette,
  Plus,
  TrendingUp,
  Users,
} from "lucide-react";
import { useLumen } from "@/components/lumen/LumenContext";
import { TagChip } from "@/components/lumen/LumenPrimitives";
import { VoiceCaptureModal } from "@/components/lumen/VoiceCaptureModal";
import { CommandPaletteModal } from "@/components/lumen/CommandPaletteModal";

const SIDEBAR_NAV = [
  { href: "/", label: "Home", icon: Home },
  { href: "/notes", label: "Notes", icon: FileText },
  { href: "/tasks", label: "Tasks", icon: CheckSquare },
  { href: "/calendar", label: "Calendar", icon: Calendar },
  { href: "/graph", label: "Graph", icon: Network },
  { href: "/insights", label: "Insights", icon: TrendingUp },
];

const FOLDERS = [
  { name: "Research", count: 14 },
  { name: "Journal", count: 11 },
  { name: "Projects", count: 9 },
];

const SIDEBAR_TAGS = ["#Design", "#Think", "#Research", "#Draft"];

export function LumenShell({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const router = useRouter();
  const {
    customWallpaper,
    notes,
    setActiveNoteId,
    addNote,
    openVoiceCapture,
    openPalette,
    toastMessage,
  } = useLumen();

  const [collapsed, setCollapsed] = useState(false);

  const wallpaperUrl = customWallpaper || "/images/ember-fire.svg";

  const handleQuickNew = () => {
    const created = addNote({
      title: `Untitled Capture ${notes.length + 1}`,
      folder: "Research",
      tags: ["#Think", "#Draft"],
      preview: "New Ember Glass note ready for blocks and [[wiki-links]].",
    });
    setActiveNoteId(created.id);
    router.push("/notes");
  };

  return (
    <div className="relative min-h-screen w-full bg-canvas text-text-hi overflow-x-hidden">
      {/* EMBER & OBSIDIAN GLASS WALLPAPER STACK (Applied on every screen) */}
      <div
        aria-hidden="true"
        className="pointer-events-none fixed inset-0 z-0 overflow-hidden bg-canvas"
      >
        {/* Fallback ambient fire glow */}
        <div className="ember-fire-fallback absolute inset-0" />

        {/* Right Full-Bleed Red Fire Image (~65% width) fading left */}
        <div
          className="absolute inset-y-0 right-0 w-[68vw] max-w-[1150px] bg-cover bg-center opacity-90"
          style={{
            backgroundImage: `url("${wallpaperUrl}")`,
            WebkitMaskImage:
              "linear-gradient(to left, rgba(0,0,0,1) 28%, rgba(0,0,0,0.45) 68%, transparent 100%)",
            maskImage:
              "linear-gradient(to left, rgba(0,0,0,1) 28%, rgba(0,0,0,0.45) 68%, transparent 100%)",
          }}
        />

        {/* Bottom-Left Mirrored Copy (55% opacity, rotated 12deg, fading upward) */}
        <div
          className="absolute -bottom-24 -left-24 w-[52vw] h-[52vh] bg-cover bg-center opacity-55"
          style={{
            backgroundImage: `url("${wallpaperUrl}")`,
            transform: "scaleX(-1) rotate(12deg)",
            WebkitMaskImage:
              "linear-gradient(to top, rgba(0,0,0,0.95) 10%, rgba(0,0,0,0.35) 58%, transparent 100%)",
            maskImage:
              "linear-gradient(to top, rgba(0,0,0,0.95) 10%, rgba(0,0,0,0.35) 58%, transparent 100%)",
          }}
        />

        {/* Center Dark Radial Vignette for Distraction-Free Reading */}
        <div
          className="absolute inset-0"
          style={{
            background:
              "radial-gradient(circle at 46% 45%, rgba(15, 9, 9, 0.55) 0%, rgba(15, 9, 9, 0.22) 55%, transparent 85%)",
          }}
        />

        {/* 40% Fractal-Noise Grain Overlay */}
        <div className="ember-noise absolute inset-0" />
      </div>

      {/* Main Layout Shell */}
      <div className="relative z-10 max-w-[1600px] mx-auto min-h-screen flex gap-5 px-3 sm:px-5 pt-4 pb-28">
        {/* Collapsible Glass Sidebar (236px -> 64px icon rail) */}
        <aside
          aria-label="Primary sidebar"
          className={`hidden md:flex flex-col shrink-0 transition-all duration-slow ease-lumen ${
            collapsed ? "w-16" : "w-[236px]"
          }`}
        >
          <div className="sticky top-4 h-[calc(100vh-2rem)] rounded-panel ember-glass p-3 flex flex-col justify-between overflow-hidden">
            <div className="flex flex-col gap-5 overflow-y-auto no-scrollbar">
              {/* Brand + Collapse Chevron */}
              <div
                className={`flex items-center gap-2 px-1 pt-1 ${
                  collapsed ? "flex-col justify-center" : "justify-between"
                }`}
              >
                <Link
                  href="/"
                  className="flex items-center justify-center gap-1.5 shrink-0"
                >
                  {collapsed ? (
                    <span className="w-8 h-8 rounded-full bg-accent text-accent-ink font-serif text-[18px] flex items-center justify-center shrink-0">
                      H
                    </span>
                  ) : (
                    <span className="font-serif text-[26px] leading-none text-text-hi tracking-tight">
                      Habotix<span className="text-accent">.</span>
                    </span>
                  )}
                </Link>

                <button
                  type="button"
                  onClick={() => setCollapsed((p) => !p)}
                  aria-label={collapsed ? "Expand sidebar" : "Collapse sidebar"}
                  className="w-7 h-7 rounded-full border border-rim text-text-md hover:text-text-hi hover:border-rim-active flex items-center justify-center transition-colors shrink-0"
                >
                  {collapsed ? (
                    <ChevronRight className="w-3.5 h-3.5" strokeWidth={1.6} />
                  ) : (
                    <ChevronLeft className="w-3.5 h-3.5" strokeWidth={1.6} />
                  )}
                </button>
              </div>

              {/* Navigation Links */}
              <nav aria-label="Workspace sections" className="flex flex-col gap-1">
                {SIDEBAR_NAV.map((item) => {
                  const Icon = item.icon;
                  const active =
                    item.href === "/"
                      ? pathname === "/"
                      : pathname === item.href ||
                        pathname.startsWith(`${item.href}/`);
                  return (
                    <Link
                      key={item.href}
                      href={item.href}
                      title={item.label}
                      aria-current={active ? "page" : undefined}
                      className={`h-10 px-3 rounded-pill flex items-center gap-3 border transition-all duration-fast ${
                        active
                          ? "bg-glass-hover border-rim-active text-text-hi font-medium"
                          : "border-transparent text-text-md hover:text-text-hi hover:bg-glass-hover/50"
                      }`}
                    >
                      <Icon
                        className={`w-[18px] h-[18px] shrink-0 ${
                          active ? "text-accent" : "text-text-md"
                        }`}
                        strokeWidth={1.6}
                        aria-hidden="true"
                      />
                      {!collapsed ? (
                        <span className="font-sans text-ui-13 truncate">
                          {item.label}
                        </span>
                      ) : null}
                    </Link>
                  );
                })}
              </nav>

              {/* Folders Group */}
              {!collapsed ? (
                <div className="flex flex-col gap-1.5 px-1">
                  <span className="px-2 font-sans text-ui-11 uppercase tracking-[0.08em] text-text-md">
                    Folders
                  </span>
                  {FOLDERS.map((folder) => (
                    <Link
                      key={folder.name}
                      href="/notes"
                      className="h-8 px-2.5 rounded-inner flex items-center justify-between text-text-md hover:text-text-hi hover:bg-glass-hover/50 transition-colors"
                    >
                      <span className="flex items-center gap-2.5 min-w-0">
                        <Folder
                          className="w-3.5 h-3.5 text-text-md shrink-0"
                          strokeWidth={1.6}
                          aria-hidden="true"
                        />
                        <span className="font-sans text-ui-13 truncate">
                          {folder.name}
                        </span>
                      </span>
                      <span className="font-sans text-ui-11 text-text-md tabular-nums">
                        {folder.count}
                      </span>
                    </Link>
                  ))}
                </div>
              ) : null}

              {/* Tags Group */}
              {!collapsed ? (
                <div className="flex flex-col gap-2 px-1">
                  <span className="px-2 font-sans text-ui-11 uppercase tracking-[0.08em] text-text-md">
                    Tags
                  </span>
                  <div className="flex flex-wrap gap-1.5 px-2">
                    {SIDEBAR_TAGS.map((tag) => (
                      <Link key={tag} href="/graph">
                        <TagChip tag={tag} />
                      </Link>
                    ))}
                  </div>
                </div>
              ) : null}

              {/* Life OS & Style Guide */}
              <div className="flex flex-col gap-1 px-1">
                <Link
                  href="/people"
                  title="People & CRM"
                  aria-current={pathname === "/people" ? "page" : undefined}
                  className={`h-9 px-2.5 rounded-pill flex items-center gap-3 border transition-colors ${
                    pathname === "/people"
                      ? "bg-glass-hover border-rim-active text-text-hi font-medium"
                      : "border-transparent text-text-md hover:text-text-hi hover:bg-glass-hover/50"
                  }`}
                >
                  <Users
                    className={`w-4 h-4 shrink-0 ${
                      pathname === "/people" ? "text-accent" : ""
                    }`}
                    strokeWidth={1.6}
                    aria-hidden="true"
                  />
                  {!collapsed ? (
                    <span className="font-sans text-ui-12 truncate">People &amp; CRM</span>
                  ) : null}
                </Link>
                <Link
                  href="/style-guide"
                  title="Assets & Style Guide"
                  aria-current={pathname === "/style-guide" ? "page" : undefined}
                  className={`h-9 px-2.5 rounded-pill flex items-center gap-3 border transition-colors ${
                    pathname === "/style-guide"
                      ? "bg-glass-hover border-rim-active text-text-hi font-medium"
                      : "border-transparent text-text-md hover:text-text-hi hover:bg-glass-hover/50"
                  }`}
                >
                  <Palette
                    className={`w-4 h-4 shrink-0 ${
                      pathname === "/style-guide" ? "text-accent" : ""
                    }`}
                    strokeWidth={1.6}
                    aria-hidden="true"
                  />
                  {!collapsed ? (
                    <span className="font-sans text-ui-12 truncate">Style Guide</span>
                  ) : null}
                </Link>
              </div>
            </div>

            {/* Bottom Profile Card with Amber-to-Rose Avatar Gradient */}
            <Link
              href="/insights"
              className="mt-2 p-2 rounded-inner bg-glass-hover/40 border border-rim hover:border-rim-active flex items-center gap-2.5 transition-colors"
            >
              <span
                className="w-8 h-8 rounded-full shrink-0 flex items-center justify-center font-sans text-ui-12 font-semibold text-accent-ink"
                style={{
                  background: "linear-gradient(135deg, #F59E0B 0%, #E11D48 100%)",
                }}
              >
                NR
              </span>
              {!collapsed ? (
                <div className="min-w-0">
                  <div className="font-sans text-ui-13 font-medium text-text-hi truncate">
                    Noa Rivera
                  </div>
                  <div className="font-sans text-ui-11 text-text-md truncate">
                    34 notes · 61 links
                  </div>
                </div>
              ) : null}
            </Link>
          </div>
        </aside>

        {/* Main Workspace Canvas */}
        <main className="flex-1 min-w-0">{children}</main>
      </div>

      {/* Floating Bottom Dock (Capture-First: + New | Big Amber Mic | AI Sparkle) */}
      <div className="fixed bottom-4 left-1/2 -translate-x-1/2 z-30">
        <div className="inline-flex items-center gap-2 px-2.5 py-2 rounded-pill ember-glass">
          <button
            type="button"
            onClick={handleQuickNew}
            aria-label="New note"
            className="inline-flex items-center gap-1.5 h-10 px-4 rounded-pill bg-glass-hover border border-rim text-text-hi font-sans text-ui-13 font-medium hover:border-rim-active transition-colors"
          >
            <Plus className="w-4 h-4" strokeWidth={1.6} aria-hidden="true" />
            <span className="hidden sm:inline">New</span>
          </button>

          <button
            type="button"
            onClick={() => openVoiceCapture("record")}
            aria-label="Voice capture"
            className="w-12 h-12 rounded-full bg-accent text-accent-ink flex items-center justify-center shadow-amber hover:scale-105 transition-transform duration-fast ease-lumen"
          >
            <Mic className="w-5 h-5" strokeWidth={1.8} aria-hidden="true" />
          </button>

          <button
            type="button"
            onClick={() => openPalette("ai")}
            aria-label="Ask AI"
            className="inline-flex items-center gap-1.5 h-10 px-4 rounded-pill bg-glass-hover border border-rim text-text-hi font-sans text-ui-13 font-medium hover:border-rim-active transition-colors"
          >
            <Bot className="w-4 h-4 text-accent" strokeWidth={1.6} aria-hidden="true" />
            <span className="hidden sm:inline">AI</span>
          </button>
        </div>
      </div>

      {/* Bottom-Center Glass Toast Pill */}
      {toastMessage ? (
        <div
          role="status"
          aria-live="polite"
          className="fixed bottom-24 left-1/2 -translate-x-1/2 z-40 px-4 py-2 rounded-pill ember-glass font-sans text-ui-13 text-text-hi"
        >
          {toastMessage}
        </div>
      ) : null}

      <VoiceCaptureModal />
      <CommandPaletteModal />
    </div>
  );
}
