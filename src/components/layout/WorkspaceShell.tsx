"use client";

import { useEffect, useState } from "react";
import { Sidebar } from "@/components/layout/Sidebar";
import { TopHeader } from "@/components/layout/TopHeader";
import { CommandPaletteModal } from "@/components/layout/CommandPaletteModal";
import { QuickCaptureModal } from "@/components/QuickCaptureModal";

interface WorkspaceShellProps {
  children: React.ReactNode;
}

export function WorkspaceShell({ children }: WorkspaceShellProps) {
  const [isDesktopCollapsed, setIsDesktopCollapsed] = useState(false);
  const [isMobileOpen, setIsMobileOpen] = useState(false);
  const [isSearchOpen, setIsSearchOpen] = useState(false);
  const [isCaptureOpen, setIsCaptureOpen] = useState(false);

  useEffect(() => {
    const savedTheme = window.localStorage.getItem("life-os-theme");
    if (savedTheme === "dark") {
      document.documentElement.classList.add("dark");
    }
  }, []);

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "k") {
        e.preventDefault();
        setIsCaptureOpen(false);
        setIsSearchOpen((prev) => !prev);
      } else if (e.key === "Escape") {
        setIsSearchOpen(false);
        setIsCaptureOpen(false);
        setIsMobileOpen(false);
      }
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, []);

  const handleToggleTheme = () => {
    const isDark = document.documentElement.classList.toggle("dark");
    window.localStorage.setItem("life-os-theme", isDark ? "dark" : "light");
  };

  return (
    <div className="min-h-screen flex w-full bg-light-surface-container-lowest dark:bg-dark-surface-container-lowest">
      <Sidebar
        isCollapsed={isDesktopCollapsed}
        isMobileOpen={isMobileOpen}
        onCollapseDesktop={() => setIsDesktopCollapsed(true)}
        onCloseMobile={() => setIsMobileOpen(false)}
        onToggleTheme={handleToggleTheme}
      />

      <div className="flex-1 min-w-0 flex flex-col bg-light-surface-container-lowest dark:bg-dark-surface-container-lowest">
        <TopHeader
          isDesktopSidebarCollapsed={isDesktopCollapsed}
          onExpandDesktopSidebar={() => setIsDesktopCollapsed(false)}
          onOpenMobileSidebar={() => setIsMobileOpen(true)}
          onOpenSearch={() => setIsSearchOpen(true)}
          onOpenQuickCapture={() => setIsCaptureOpen(true)}
        />

        <main className="flex-1 w-full max-w-6xl mx-auto px-gutter-md sm:px-page-margin py-gutter-xl flex flex-col gap-gutter-lg">
          {children}
        </main>
      </div>

      <CommandPaletteModal
        isOpen={isSearchOpen}
        onClose={() => setIsSearchOpen(false)}
      />

      <QuickCaptureModal
        isOpen={isCaptureOpen}
        onClose={() => setIsCaptureOpen(false)}
      />
    </div>
  );
}
