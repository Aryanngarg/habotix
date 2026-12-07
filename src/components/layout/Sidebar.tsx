"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  Brain,
  ChevronsUpDown,
  Moon,
  PanelLeftClose,
  Settings,
  Sun,
  X,
} from "lucide-react";
import { WORKSPACE_ROUTES } from "@/lib/navigation";
import { NavIcon } from "@/components/layout/NavIcon";

interface SidebarProps {
  isCollapsed: boolean;
  isMobileOpen: boolean;
  onCollapseDesktop: () => void;
  onCloseMobile: () => void;
  onToggleTheme: () => void;
}

export function Sidebar({
  isCollapsed,
  isMobileOpen,
  onCollapseDesktop,
  onCloseMobile,
  onToggleTheme,
}: SidebarProps) {
  const pathname = usePathname();

  const renderSidebarInner = (isMobile: boolean) => (
    <div className="flex h-full flex-col justify-between bg-light-surface-container-low dark:bg-dark-surface-container-low">
      <div className="flex flex-col gap-gutter-md p-gutter-sm">
        {/* Workspace Switcher & Collapse Control */}
        <div className="flex items-center justify-between gap-gutter-xs px-gutter-xs py-gutter-xs">
          <Link
            href="/"
            onClick={isMobile ? onCloseMobile : undefined}
            className="flex flex-1 min-w-0 items-center justify-between gap-gutter-sm px-gutter-sm py-gutter-xs rounded hover:bg-light-surface-container dark:hover:bg-dark-surface-container transition-colors duration-state-change ease-state-change"
          >
            <span className="flex items-center gap-gutter-sm min-w-0">
              <span className="w-6 h-6 rounded-sm bg-light-primary dark:bg-dark-primary text-light-on-primary dark:text-dark-on-primary flex items-center justify-center shrink-0">
                <Brain className="w-3.5 h-3.5" aria-hidden="true" />
              </span>
              <span className="font-label text-label-lg text-light-on-surface dark:text-dark-on-surface truncate">
                Life OS
              </span>
            </span>
            <ChevronsUpDown
              className="w-3.5 h-3.5 text-light-on-surface-variant dark:text-dark-on-surface-variant shrink-0"
              aria-hidden="true"
            />
          </Link>

          <button
            type="button"
            onClick={isMobile ? onCloseMobile : onCollapseDesktop}
            aria-label={isMobile ? "Close sidebar" : "Collapse sidebar"}
            title={isMobile ? "Close sidebar" : "Collapse sidebar"}
            className="inline-flex items-center justify-center w-7 h-7 rounded text-light-on-surface-variant dark:text-dark-on-surface-variant hover:bg-light-surface-container dark:hover:bg-dark-surface-container hover:text-light-on-surface dark:hover:text-dark-on-surface transition-colors duration-state-change ease-state-change"
          >
            {isMobile ? (
              <X className="w-4 h-4" aria-hidden="true" />
            ) : (
              <PanelLeftClose className="w-4 h-4" aria-hidden="true" />
            )}
          </button>
        </div>

        {/* Navigation Links */}
        <nav aria-label="Primary sections" className="flex flex-col gap-gutter-xs px-gutter-xs">
          <div className="px-gutter-sm py-gutter-xs">
            <span className="font-label text-label-sm uppercase tracking-wider text-light-on-surface-variant dark:text-dark-on-surface-variant">
              Workspace
            </span>
          </div>

          {WORKSPACE_ROUTES.map((route) => {
            const isActive =
              route.href === "/"
                ? pathname === "/"
                : pathname === route.href || pathname.startsWith(`${route.href}/`);

            return (
              <Link
                key={route.href}
                href={route.href}
                onClick={isMobile ? onCloseMobile : undefined}
                aria-current={isActive ? "page" : undefined}
                className={`w-full flex items-center justify-between gap-gutter-sm px-gutter-sm py-gutter-xs rounded transition-colors duration-state-change ease-state-change ${
                  isActive
                    ? "bg-light-surface-container-high dark:bg-dark-surface-container-high text-light-on-surface dark:text-dark-on-surface"
                    : "text-light-on-surface-variant dark:text-dark-on-surface-variant hover:bg-light-surface-container dark:hover:bg-dark-surface-container hover:text-light-on-surface dark:hover:text-dark-on-surface"
                }`}
              >
                <span className="flex items-center gap-gutter-sm min-w-0">
                  <NavIcon
                    name={route.icon}
                    className={`w-4 h-4 shrink-0 ${
                      isActive
                        ? "text-light-on-surface dark:text-dark-on-surface"
                        : ""
                    }`}
                  />
                  <span className="font-label text-label-lg truncate">
                    {route.label}
                  </span>
                </span>
                {route.badge ? (
                  <span className="font-mono text-mono-sm text-light-on-surface-variant dark:text-dark-on-surface-variant tabular-nums shrink-0">
                    {route.badge}
                  </span>
                ) : null}
              </Link>
            );
          })}
        </nav>
      </div>

      {/* Bottom Workspace Profile & Theme Toggle */}
      <div className="p-gutter-sm border-t border-light-outline-variant dark:border-dark-outline-variant flex items-center justify-between gap-gutter-sm">
        <div className="flex items-center gap-gutter-sm min-w-0 px-gutter-xs py-gutter-xs">
          <div className="w-7 h-7 rounded-full bg-light-primary dark:bg-dark-primary text-light-on-primary dark:text-dark-on-primary flex items-center justify-center shrink-0">
            <span className="font-label text-label-sm">SB</span>
          </div>
          <div className="flex flex-col min-w-0">
            <span className="font-label text-label-lg text-light-on-surface dark:text-dark-on-surface truncate">
              Second Brain
            </span>
            <span className="font-label text-label-sm text-light-on-surface-variant dark:text-dark-on-surface-variant truncate">
              Local SQLite
            </span>
          </div>
        </div>

        <div className="flex items-center gap-gutter-xs shrink-0">
          <button
            type="button"
            onClick={onToggleTheme}
            aria-label="Toggle dark mode"
            title="Toggle light or dark theme"
            className="inline-flex items-center justify-center w-7 h-7 rounded text-light-on-surface-variant dark:text-dark-on-surface-variant hover:bg-light-surface-container dark:hover:bg-dark-surface-container hover:text-light-on-surface dark:hover:text-dark-on-surface transition-colors duration-state-change ease-state-change"
          >
            <Moon className="w-4 h-4 dark:hidden" aria-hidden="true" />
            <Sun className="w-4 h-4 hidden dark:inline-block" aria-hidden="true" />
          </button>
          <Link
            href="/"
            aria-label="Workspace overview"
            title="Workspace overview"
            onClick={isMobile ? onCloseMobile : undefined}
            className="inline-flex items-center justify-center w-7 h-7 rounded text-light-on-surface-variant dark:text-dark-on-surface-variant hover:bg-light-surface-container dark:hover:bg-dark-surface-container hover:text-light-on-surface dark:hover:text-dark-on-surface transition-colors duration-state-change ease-state-change"
          >
            <Settings className="w-4 h-4" aria-hidden="true" />
          </Link>
        </div>
      </div>
    </div>
  );

  return (
    <>
      {/* Desktop Collapsible Sidebar */}
      {!isCollapsed && (
        <aside
          aria-label="Workspace navigation"
          className="hidden lg:flex w-64 shrink-0 min-h-screen sticky top-0 h-screen flex-col border-r border-light-outline-variant dark:border-dark-outline-variant bg-light-surface-container-low dark:bg-dark-surface-container-low transition-opacity duration-surface-enter ease-surface-enter"
        >
          {renderSidebarInner(false)}
        </aside>
      )}

      {/* Mobile Drawer Sidebar */}
      {isMobileOpen && (
        <div className="fixed inset-0 z-40 flex lg:hidden">
          <div
            onClick={onCloseMobile}
            aria-hidden="true"
            className="fixed inset-0 bg-light-primary/30 dark:bg-dark-primary-container/60"
          />
          <aside
            aria-label="Mobile workspace navigation"
            className="relative z-10 w-64 max-w-[85vw] h-full border-r border-light-outline-variant dark:border-dark-outline-variant bg-light-surface-container-low dark:bg-dark-surface-container-low shadow-surface-modal"
          >
            {renderSidebarInner(true)}
          </aside>
        </div>
      )}
    </>
  );
}
