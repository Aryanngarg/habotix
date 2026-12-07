"use client";

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useState,
} from "react";
import {
  INITIAL_NOTES,
  INITIAL_TASKS,
  type LumenNote,
  type LumenTask,
  type NoteBlock,
  type TaskStatus,
} from "@/lib/lumen-data";

export type VoiceModalTab = "record" | "transcript";
export type PaletteMode = "search" | "ai";

export interface UserProfile {
  name: string;
  role: string;
  dailyCalorieTarget: number;
}

const DEFAULT_PROFILE: UserProfile = {
  name: "Your Profile",
  role: "Edit profile",
  dailyCalorieTarget: 2000,
};

interface LumenContextValue {
  profile: UserProfile;
  updateProfile: (next: UserProfile) => void;
  customWallpaper: string | null;
  setCustomWallpaper: (url: string | null) => void;
  notes: LumenNote[];
  activeNoteId: string;
  setActiveNoteId: (id: string) => void;
  addNote: (note: Partial<LumenNote> & { title: string }) => LumenNote;
  updateNoteBlocks: (noteId: string, blocks: NoteBlock[]) => void;
  tasks: LumenTask[];
  addTask: (task: Omit<LumenTask, "id">) => void;
  moveTaskStatus: (taskId: string, status: TaskStatus) => void;
  toggleTaskSelected: (taskId: string) => void;
  updateTaskTitle: (taskId: string, title: string) => void;
  isVoiceOpen: boolean;
  voiceTab: VoiceModalTab;
  openVoiceCapture: (tab?: VoiceModalTab) => void;
  closeVoiceCapture: () => void;
  isPaletteOpen: boolean;
  paletteMode: PaletteMode;
  paletteQuery: string;
  openPalette: (mode?: PaletteMode, initialQuery?: string) => void;
  closePalette: () => void;
  toastMessage: string | null;
  showToast: (message: string) => void;
}

const LumenContext = createContext<LumenContextValue | null>(null);

export function LumenProvider({ children }: { children: React.ReactNode }) {
  const [profile, setProfile] = useState<UserProfile>(DEFAULT_PROFILE);
  const [customWallpaper, setCustomWallpaperState] = useState<string | null>(
    null
  );
  const [notes, setNotes] = useState<LumenNote[]>(INITIAL_NOTES);
  const [activeNoteId, setActiveNoteId] = useState<string>(
    INITIAL_NOTES[0]?.id ?? ""
  );
  const [tasks, setTasks] = useState<LumenTask[]>(INITIAL_TASKS);

  const [isVoiceOpen, setIsVoiceOpen] = useState(false);
  const [voiceTab, setVoiceTab] = useState<VoiceModalTab>("record");

  const [isPaletteOpen, setIsPaletteOpen] = useState(false);
  const [paletteMode, setPaletteMode] = useState<PaletteMode>("search");
  const [paletteQuery, setPaletteQuery] = useState("");

  const [toastMessage, setToastMessage] = useState<string | null>(null);

  const showToast = useCallback((message: string) => {
    setToastMessage(message);
  }, []);

  useEffect(() => {
    if (!toastMessage) return;
    const timer = window.setTimeout(() => setToastMessage(null), 2800);
    return () => window.clearTimeout(timer);
  }, [toastMessage]);

  useEffect(() => {
    const saved = window.localStorage.getItem("lumen-ember-wallpaper");
    if (saved) setCustomWallpaperState(saved);
    const savedProfile = window.localStorage.getItem("habotix-profile");
    if (savedProfile) {
      try {
        const parsed = JSON.parse(savedProfile) as Partial<UserProfile>;
        setProfile({
          name: parsed.name?.trim() || DEFAULT_PROFILE.name,
          role: parsed.role?.trim() || DEFAULT_PROFILE.role,
          dailyCalorieTarget:
            typeof parsed.dailyCalorieTarget === "number" &&
            parsed.dailyCalorieTarget > 0
              ? parsed.dailyCalorieTarget
              : DEFAULT_PROFILE.dailyCalorieTarget,
        });
      } catch {
        // Ignore invalid profile JSON
      }
    }
  }, []);

  const updateProfile = useCallback(
    (next: UserProfile) => {
      const cleaned: UserProfile = {
        name: next.name.trim() || DEFAULT_PROFILE.name,
        role: next.role.trim() || DEFAULT_PROFILE.role,
        dailyCalorieTarget:
          Number(next.dailyCalorieTarget) > 0
            ? Number(next.dailyCalorieTarget)
            : DEFAULT_PROFILE.dailyCalorieTarget,
      };
      setProfile(cleaned);
      window.localStorage.setItem("habotix-profile", JSON.stringify(cleaned));
      showToast("Profile updated");
    },
    [showToast]
  );

  const setCustomWallpaper = useCallback(
    (url: string | null) => {
      setCustomWallpaperState(url);
      if (url) {
        window.localStorage.setItem("lumen-ember-wallpaper", url);
        showToast("Custom wallpaper applied");
      } else {
        window.localStorage.removeItem("lumen-ember-wallpaper");
        showToast("Restored Ember Fire wallpaper");
      }
    },
    [showToast]
  );

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "k") {
        e.preventDefault();
        setIsVoiceOpen(false);
        setPaletteMode("search");
        setPaletteQuery("");
        setIsPaletteOpen((prev) => !prev);
      } else if (e.key === "Escape") {
        setIsPaletteOpen(false);
        setIsVoiceOpen(false);
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, []);

  const addNote = useCallback(
    (input: Partial<LumenNote> & { title: string }): LumenNote => {
      const slug = `${input.title
        .toLowerCase()
        .replace(/[^a-z0-9]+/g, "-")
        .replace(/^-|-$/g, "")}-${Date.now().toString().slice(-4)}`;

      const created: LumenNote = {
        id: slug,
        title: input.title,
        folder: input.folder ?? "Research",
        tags: input.tags ?? ["#Think", "#Draft"],
        date: "Dec 7, 2026",
        time: "18:20",
        wordCount: input.wordCount ?? 48,
        preview:
          input.preview ??
          "Freshly captured note ready for linking and synthesis.",
        aiSummary:
          input.aiSummary ??
          "Captured directly into Habotix. Add [[wiki-links]] or slash blocks to expand.",
        backlinks: input.backlinks ?? [],
        blocks: input.blocks ?? [
          {
            id: `${slug}-1`,
            type: "text",
            content:
              input.preview ??
              "Start writing or type / to insert a heading, todo, callout, or wiki-link.",
          },
        ],
        transcript: input.transcript ?? [],
        timelineWeek: 12,
      };
      setNotes((prev) => [created, ...prev]);
      setActiveNoteId(created.id);
      showToast(`Saved to ${created.title}`);
      return created;
    },
    [showToast]
  );

  const updateNoteBlocks = useCallback((noteId: string, blocks: NoteBlock[]) => {
    setNotes((prev) =>
      prev.map((note) =>
        note.id === noteId
          ? {
              ...note,
              blocks,
              wordCount: blocks
                .map((b) => b.content.trim().split(/\s+/).filter(Boolean).length)
                .reduce((a, b) => a + b, 0),
            }
          : note
      )
    );
  }, []);

  const addTask = useCallback(
    (task: Omit<LumenTask, "id">) => {
      const next: LumenTask = {
        ...task,
        id: `task-${Date.now()}-${Math.floor(Math.random() * 1000)}`,
      };
      setTasks((prev) => [next, ...prev]);
      showToast(`Added "${next.title}"`);
    },
    [showToast]
  );

  const moveTaskStatus = useCallback(
    (taskId: string, status: TaskStatus) => {
      setTasks((prev) =>
        prev.map((task) => (task.id === taskId ? { ...task, status } : task))
      );
      showToast(`Moved task to ${status}`);
    },
    [showToast]
  );

  const toggleTaskSelected = useCallback((taskId: string) => {
    setTasks((prev) =>
      prev.map((task) =>
        task.id === taskId ? { ...task, selected: !task.selected } : task
      )
    );
  }, []);

  const updateTaskTitle = useCallback((taskId: string, title: string) => {
    setTasks((prev) =>
      prev.map((task) => (task.id === taskId ? { ...task, title } : task))
    );
  }, []);

  const openVoiceCapture = useCallback((tab: VoiceModalTab = "record") => {
    setIsPaletteOpen(false);
    setVoiceTab(tab);
    setIsVoiceOpen(true);
  }, []);

  const closeVoiceCapture = useCallback(() => {
    setIsVoiceOpen(false);
  }, []);

  const openPalette = useCallback(
    (mode: PaletteMode = "search", initialQuery = "") => {
      setIsVoiceOpen(false);
      setPaletteMode(mode);
      setPaletteQuery(initialQuery);
      setIsPaletteOpen(true);
    },
    []
  );

  const closePalette = useCallback(() => {
    setIsPaletteOpen(false);
  }, []);

  return (
    <LumenContext.Provider
      value={{
        profile,
        updateProfile,
        customWallpaper,
        setCustomWallpaper,
        notes,
        activeNoteId,
        setActiveNoteId,
        addNote,
        updateNoteBlocks,
        tasks,
        addTask,
        moveTaskStatus,
        toggleTaskSelected,
        updateTaskTitle,
        isVoiceOpen,
        voiceTab,
        openVoiceCapture,
        closeVoiceCapture,
        isPaletteOpen,
        paletteMode,
        paletteQuery,
        openPalette,
        closePalette,
        toastMessage,
        showToast,
      }}
    >
      {children}
    </LumenContext.Provider>
  );
}

export function useLumen() {
  const ctx = useContext(LumenContext);
  if (!ctx) {
    throw new Error("useLumen must be used within LumenProvider");
  }
  return ctx;
}
