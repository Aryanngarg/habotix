"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { ArrowRight, Search } from "lucide-react";
import { WORKSPACE_ROUTES } from "@/lib/navigation";
import { NavIcon } from "@/components/layout/NavIcon";

interface CommandPaletteModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export function CommandPaletteModal({ isOpen, onClose }: CommandPaletteModalProps) {
  const [query, setQuery] = useState("");
  const inputRef = useRef<HTMLInputElement>(null);
  const router = useRouter();

  useEffect(() => {
    if (!isOpen) {
      setQuery("");
      return;
    }
    const timer = window.setTimeout(() => {
      inputRef.current?.focus();
    }, 10);
    return () => window.clearTimeout(timer);
  }, [isOpen]);

  const filteredRoutes = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return WORKSPACE_ROUTES;
    return WORKSPACE_ROUTES.filter(
      (route) =>
        route.label.toLowerCase().includes(q) ||
        route.description.toLowerCase().includes(q)
    );
  }, [query]);

  if (!isOpen) return null;

  const handleNavigate = (href: string) => {
    onClose();
    router.push(href);
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="cmd-k-title"
      className="fixed inset-0 z-50 flex items-start justify-center bg-light-primary/30 dark:bg-dark-primary-container/60 pt-24 px-gutter-md"
      onClick={onClose}
    >
      <div
        className="w-full max-w-lg rounded-lg border border-light-outline-variant dark:border-dark-outline-variant bg-light-surface-container-lowest dark:bg-dark-surface-container-low shadow-surface-popover overflow-hidden"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center gap-gutter-sm px-gutter-md py-gutter-sm border-b border-light-outline-variant dark:border-dark-outline-variant">
          <Search
            className="w-4 h-4 text-light-on-surface-variant dark:text-dark-on-surface-variant shrink-0"
            aria-hidden="true"
          />
          <input
            ref={inputRef}
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === "Enter" && filteredRoutes.length > 0) {
                e.preventDefault();
                handleNavigate(filteredRoutes[0].href);
              }
            }}
            placeholder="Jump to workspace page, person, or skill..."
            className="flex-1 bg-transparent border-none text-body-md text-light-on-surface dark:text-dark-on-surface placeholder-light-on-surface-variant dark:placeholder-dark-on-surface-variant focus:outline-none focus:ring-0"
          />
          <button
            type="button"
            onClick={onClose}
            aria-label="Close search"
            className="px-1.5 py-0.5 rounded-sm border border-light-outline-variant dark:border-dark-outline-variant font-mono text-mono-sm text-light-on-surface-variant dark:text-dark-on-surface-variant hover:bg-light-surface-container-low dark:hover:bg-dark-surface-container"
          >
            ESC
          </button>
        </div>

        <div className="p-gutter-sm flex flex-col gap-gutter-xs max-h-80 overflow-y-auto">
          <span
            id="cmd-k-title"
            className="px-gutter-sm py-1 font-label text-label-sm uppercase tracking-wider text-light-on-surface-variant dark:text-dark-on-surface-variant"
          >
            Workspace Routes
          </span>

          {filteredRoutes.length === 0 ? (
            <p className="px-gutter-sm py-gutter-md font-body text-body-sm text-light-on-surface-variant dark:text-dark-on-surface-variant">
              No matching workspace routes found.
            </p>
          ) : (
            filteredRoutes.map((route) => (
              <button
                key={route.href}
                type="button"
                onClick={() => handleNavigate(route.href)}
                className="w-full flex items-center justify-between gap-gutter-sm px-gutter-sm py-gutter-xs rounded hover:bg-light-surface-container-low dark:hover:bg-dark-surface-container text-left transition-colors duration-state-change ease-state-change"
              >
                <span className="flex items-center gap-gutter-sm min-w-0">
                  <NavIcon
                    name={route.icon}
                    className="w-4 h-4 text-light-on-surface-variant dark:text-dark-on-surface-variant shrink-0"
                  />
                  <span className="font-body text-body-md text-light-on-surface dark:text-dark-on-surface truncate">
                    {route.label}
                  </span>
                </span>
                <span className="flex items-center gap-gutter-xs shrink-0 font-mono text-mono-sm text-light-on-surface-variant dark:text-dark-on-surface-variant">
                  <span>{route.href}</span>
                  <ArrowRight className="w-3 h-3" aria-hidden="true" />
                </span>
              </button>
            ))
          )}
        </div>
      </div>
    </div>
  );
}
