"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { Brain, ChevronRight, Mic, PanelLeftOpen, Search } from "lucide-react";
import { getRouteMeta } from "@/lib/navigation";
import { NavIcon } from "@/components/layout/NavIcon";

interface TopHeaderProps {
  isDesktopSidebarCollapsed: boolean;
  onExpandDesktopSidebar: () => void;
  onOpenMobileSidebar: () => void;
  onOpenSearch: () => void;
  onOpenQuickCapture: () => void;
}

export function TopHeader({
  isDesktopSidebarCollapsed,
  onExpandDesktopSidebar,
  onOpenMobileSidebar,
  onOpenSearch,
  onOpenQuickCapture,
}: TopHeaderProps) {
  const pathname = usePathname();
  const currentRoute = getRouteMeta(pathname);

  return (
    <header className="sticky top-0 z-20 h-12 px-gutter-md lg:px-gutter-lg border-b border-light-outline-variant dark:border-dark-outline-variant bg-light-surface-container-lowest dark:bg-dark-surface-container-lowest flex items-center justify-between gap-gutter-md">
      {/* Left: Expand / Drawer toggle + Breadcrumbs */}
      <div className="flex items-center gap-gutter-sm min-w-0">
        {/* Mobile drawer button */}
        <button
          type="button"
          onClick={onOpenMobileSidebar}
          aria-label="Open navigation menu"
          className="inline-flex lg:hidden items-center justify-center w-7 h-7 rounded text-light-on-surface-variant dark:text-dark-on-surface-variant hover:bg-light-surface-container dark:hover:bg-dark-surface-container hover:text-light-on-surface dark:hover:text-dark-on-surface transition-colors duration-state-change ease-state-change"
        >
          <PanelLeftOpen className="w-4 h-4" aria-hidden="true" />
        </button>

        {/* Desktop expand button when sidebar is collapsed */}
        {isDesktopSidebarCollapsed && (
          <button
            type="button"
            onClick={onExpandDesktopSidebar}
            aria-label="Expand sidebar"
            title="Expand sidebar"
            className="hidden lg:inline-flex items-center justify-center w-7 h-7 rounded text-light-on-surface-variant dark:text-dark-on-surface-variant hover:bg-light-surface-container dark:hover:bg-dark-surface-container hover:text-light-on-surface dark:hover:text-dark-on-surface transition-colors duration-state-change ease-state-change"
          >
            <PanelLeftOpen className="w-4 h-4" aria-hidden="true" />
          </button>
        )}

        <nav aria-label="Breadcrumb" className="flex items-center gap-gutter-xs min-w-0">
          <Link
            href="/"
            className="hidden sm:flex items-center gap-gutter-xs text-light-on-surface-variant dark:text-dark-on-surface-variant hover:text-light-on-surface dark:hover:text-dark-on-surface transition-colors duration-state-change ease-state-change"
          >
            <Brain className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
            <span className="font-body text-body-sm truncate">My Second Brain</span>
          </Link>
          <ChevronRight
            className="hidden sm:inline-block w-3.5 h-3.5 text-light-on-surface-variant dark:text-dark-on-surface-variant shrink-0"
            aria-hidden="true"
          />
          <span className="flex items-center gap-gutter-xs text-light-on-surface dark:text-dark-on-surface min-w-0">
            <NavIcon name={currentRoute.icon} className="w-3.5 h-3.5 shrink-0" />
            <span className="font-label text-label-lg truncate">
              {currentRoute.shortLabel}
            </span>
          </span>
        </nav>
      </div>

      {/* Right: Search Command Shortcut (Cmd+K) + Quick Capture CTA */}
      <div className="flex items-center gap-gutter-sm shrink-0">
        <button
          type="button"
          onClick={onOpenSearch}
          aria-label="Global search, Cmd+K"
          className="inline-flex items-center gap-gutter-sm sm:gap-gutter-md px-gutter-sm py-1.5 rounded border border-light-outline-variant dark:border-dark-outline-variant bg-light-surface-container-low dark:bg-dark-surface-container-low text-light-on-surface-variant dark:text-dark-on-surface-variant hover:text-light-on-surface dark:hover:text-dark-on-surface hover:bg-light-surface-container dark:hover:bg-dark-surface-container transition-colors duration-state-change ease-state-change"
        >
          <span className="flex items-center gap-gutter-xs">
            <Search className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
            <span className="hidden md:inline font-body text-body-sm">
              Search notes, people, skills...
            </span>
            <span className="md:hidden font-body text-body-sm">Search</span>
          </span>
          <kbd className="px-1.5 py-0.5 rounded-sm bg-light-surface-container-lowest dark:bg-dark-surface-container-lowest border border-light-outline-variant dark:border-dark-outline-variant font-mono text-mono-sm text-light-on-surface-variant dark:text-dark-on-surface-variant">
            Cmd+K
          </kbd>
        </button>

        <button
          type="button"
          onClick={onOpenQuickCapture}
          className="inline-flex items-center justify-center gap-gutter-xs px-gutter-md py-1.5 rounded bg-light-secondary dark:bg-dark-secondary text-light-on-secondary dark:text-dark-on-secondary hover:bg-light-secondary-container dark:hover:bg-dark-secondary-container transition-colors duration-state-change ease-state-change focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-light-secondary dark:focus-visible:ring-dark-secondary"
        >
          <Mic className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
          <span className="font-label text-label-lg">Quick Capture</span>
        </button>
      </div>
    </header>
  );
}
