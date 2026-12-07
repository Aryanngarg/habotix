"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import Link from "next/link";
import {
  ArrowRight,
  CheckCircle2,
  Loader2,
  Mic,
  Sparkles,
  Square,
  Trash2,
} from "lucide-react";

interface ModificationItem {
  category: string;
  table: string;
  operation: "inserted" | "updated" | "matched";
  rowId: number;
  summary: string;
}

interface ChatEntry {
  id: string;
  role: "user" | "assistant" | "error";
  inputType?: "text" | "audio";
  text: string;
  modifications?: ModificationItem[];
  timestamp: string;
}

const TABLE_ROUTE_MAP: Record<string, { label: string; href: string }> = {
  people: { label: "People & CRM", href: "/people" },
  events_meetings: { label: "Events & Meetings", href: "/events" },
  health_logs: { label: "Health & Nutrition", href: "/health" },
  habits: { label: "Daily Habits", href: "/habits" },
  skills: { label: "Skills & Learnings", href: "/learnings" },
  learnings: { label: "Skills & Learnings", href: "/learnings" },
};

function formatElapsed(seconds: number): string {
  const mins = Math.floor(seconds / 60)
    .toString()
    .padStart(2, "0");
  const secs = (seconds % 60).toString().padStart(2, "0");
  return `${mins}:${secs}`;
}

export default function PersonalManagerHomePage() {
  const [command, setCommand] = useState("");
  const [entries, setEntries] = useState<ChatEntry[]>([]);
  const [isSending, setIsSending] = useState(false);

  // Web Audio recording state
  const [isRecording, setIsRecording] = useState(false);
  const [elapsedSeconds, setElapsedSeconds] = useState(0);
  const [audioBlob, setAudioBlob] = useState<Blob | null>(null);
  const [audioPreviewUrl, setAudioPreviewUrl] = useState<string | null>(null);
  const [audioLevels, setAudioLevels] = useState<number[]>(() =>
    Array(12).fill(0.2)
  );

  const inputRef = useRef<HTMLInputElement>(null);
  const mediaRecorderRef = useRef<MediaRecorder | null>(null);
  const mediaStreamRef = useRef<MediaStream | null>(null);
  const audioCtxRef = useRef<AudioContext | null>(null);
  const rafRef = useRef<number | null>(null);
  const timerRef = useRef<number | null>(null);
  const chunksRef = useRef<Blob[]>([]);

  const cleanupRecording = useCallback(() => {
    if (rafRef.current !== null) {
      window.cancelAnimationFrame(rafRef.current);
      rafRef.current = null;
    }
    if (timerRef.current !== null) {
      window.clearInterval(timerRef.current);
      timerRef.current = null;
    }
    if (
      mediaRecorderRef.current &&
      mediaRecorderRef.current.state !== "inactive"
    ) {
      try {
        mediaRecorderRef.current.stop();
      } catch {
        // Ignore already stopped
      }
    }
    mediaRecorderRef.current = null;
    if (mediaStreamRef.current) {
      mediaStreamRef.current.getTracks().forEach((t) => t.stop());
      mediaStreamRef.current = null;
    }
    if (audioCtxRef.current) {
      void audioCtxRef.current.close().catch(() => undefined);
      audioCtxRef.current = null;
    }
    setIsRecording(false);
    setAudioLevels(Array(12).fill(0.2));
  }, []);

  useEffect(() => {
    inputRef.current?.focus();
    return () => cleanupRecording();
  }, [cleanupRecording]);

  const clearAudio = useCallback(() => {
    if (audioPreviewUrl) URL.revokeObjectURL(audioPreviewUrl);
    setAudioPreviewUrl(null);
    setAudioBlob(null);
    setElapsedSeconds(0);
  }, [audioPreviewUrl]);

  const startRecording = async () => {
    clearAudio();
    if (!navigator.mediaDevices?.getUserMedia || typeof MediaRecorder === "undefined") {
      setEntries((prev) => [
        ...prev,
        {
          id: `err-${Date.now()}`,
          role: "error",
          text: "Microphone recording is not supported in this browser.",
          timestamp: new Date().toLocaleTimeString([], {
            hour: "2-digit",
            minute: "2-digit",
          }),
        },
      ]);
      return;
    }

    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      mediaStreamRef.current = stream;

      const AudioCtx =
        window.AudioContext ||
        (window as unknown as { webkitAudioContext: typeof AudioContext })
          .webkitAudioContext;
      const ctx = new AudioCtx();
      audioCtxRef.current = ctx;
      const source = ctx.createMediaStreamSource(stream);
      const analyser = ctx.createAnalyser();
      analyser.fftSize = 64;
      source.connect(analyser);
      const data = new Uint8Array(analyser.frequencyBinCount);

      const updateLevels = () => {
        analyser.getByteFrequencyData(data);
        setAudioLevels(
          Array.from({ length: 12 }, (_, i) =>
            Math.max(0.18, Math.min(1, (data[i * 2] ?? 0) / 190))
          )
        );
        rafRef.current = window.requestAnimationFrame(updateLevels);
      };
      rafRef.current = window.requestAnimationFrame(updateLevels);

      const recorder = new MediaRecorder(stream);
      chunksRef.current = [];
      recorder.ondataavailable = (e) => {
        if (e.data.size > 0) chunksRef.current.push(e.data);
      };
      recorder.onstop = () => {
        const blob = new Blob(chunksRef.current, {
          type: recorder.mimeType || "audio/webm",
        });
        if (blob.size > 0) {
          setAudioBlob(blob);
          setAudioPreviewUrl(URL.createObjectURL(blob));
        }
        chunksRef.current = [];
      };

      mediaRecorderRef.current = recorder;
      recorder.start(250);
      setIsRecording(true);
      setElapsedSeconds(0);
      timerRef.current = window.setInterval(() => {
        setElapsedSeconds((s) => s + 1);
      }, 1000);
    } catch (error) {
      cleanupRecording();
      setEntries((prev) => [
        ...prev,
        {
          id: `err-${Date.now()}`,
          role: "error",
          text:
            error instanceof Error
              ? error.message
              : "Microphone permission denied.",
          timestamp: new Date().toLocaleTimeString([], {
            hour: "2-digit",
            minute: "2-digit",
          }),
        },
      ]);
    }
  };

  const stopRecording = () => {
    if (rafRef.current !== null) {
      window.cancelAnimationFrame(rafRef.current);
      rafRef.current = null;
    }
    if (timerRef.current !== null) {
      window.clearInterval(timerRef.current);
      timerRef.current = null;
    }
    if (
      mediaRecorderRef.current &&
      mediaRecorderRef.current.state !== "inactive"
    ) {
      mediaRecorderRef.current.stop();
    }
    if (mediaStreamRef.current) {
      mediaStreamRef.current.getTracks().forEach((t) => t.stop());
      mediaStreamRef.current = null;
    }
    if (audioCtxRef.current) {
      void audioCtxRef.current.close().catch(() => undefined);
      audioCtxRef.current = null;
    }
    setIsRecording(false);
    setAudioLevels(Array(12).fill(0.2));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (isSending || isRecording) return;
    if (!command.trim() && !audioBlob) return;

    const nowLabel = new Date().toLocaleTimeString([], {
      hour: "2-digit",
      minute: "2-digit",
    });

    const userText = command.trim() || `Voice command (${formatElapsed(elapsedSeconds)})`;
    setEntries((prev) => [
      ...prev,
      {
        id: `usr-${Date.now()}`,
        role: "user",
        inputType: audioBlob ? "audio" : "text",
        text: userText,
        timestamp: nowLabel,
      },
    ]);

    setIsSending(true);
    const pendingAudio = audioBlob;
    const pendingText = command.trim();
    setCommand("");
    clearAudio();

    try {
      let res: Response;
      if (pendingAudio) {
        const formData = new FormData();
        formData.append("audio", pendingAudio, "voice-command.webm");
        if (pendingText) formData.append("text", pendingText);
        res = await fetch("/api/quick-capture", {
          method: "POST",
          body: formData,
        });
      } else {
        res = await fetch("/api/quick-capture", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ text: pendingText }),
        });
      }

      const data = (await res.json()) as {
        ok?: boolean;
        transcript?: string;
        modifications?: ModificationItem[];
        error?: string;
      };

      if (!res.ok || !data.ok) {
        setEntries((prev) => [
          ...prev,
          {
            id: `err-${Date.now()}`,
            role: "error",
            text: data.error || "Failed to process command.",
            timestamp: nowLabel,
          },
        ]);
        return;
      }

      const mods = data.modifications ?? [];
      setEntries((prev) => [
        ...prev,
        {
          id: `ai-${Date.now()}`,
          role: "assistant",
          text:
            mods.length > 0
              ? data.transcript
                ? `Organized "${data.transcript}" into ${mods.length} ${
                    mods.length === 1 ? "entry" : "entries"
                  }.`
                : `Organized into ${mods.length} ${
                    mods.length === 1 ? "entry" : "entries"
                  }.`
              : "Heard your note, but no structured database changes were matched.",
          modifications: mods,
          timestamp: nowLabel,
        },
      ]);
    } catch (error) {
      setEntries((prev) => [
        ...prev,
        {
          id: `err-${Date.now()}`,
          role: "error",
          text:
            error instanceof Error
              ? error.message
              : "Network error reaching Personal Manager AI.",
          timestamp: nowLabel,
        },
      ]);
    } finally {
      setIsSending(false);
    }
  };

  return (
    <div className="min-h-[calc(100vh-8rem)] flex flex-col items-center justify-center px-2">
      <div className="w-full max-w-2xl flex flex-col gap-6 liquid-enter">
        {/* Clean Minimalist Header */}
        <div className="text-center flex flex-col items-center gap-2">
          <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-pill ember-glass liquid-float font-sans text-ui-11 uppercase tracking-[0.08em] text-text-md">
            <Sparkles className="w-3.5 h-3.5 text-accent" strokeWidth={1.6} />
            <span>Personal Manager AI</span>
          </div>
          <h1 className="font-serif text-display-44 sm:text-display-46 text-text-hi">
            Tell me anything, <span className="italic text-accent">I&apos;ll organize it</span>
          </h1>
          <p className="font-sans text-ui-14 text-text-md max-w-md">
            Speak or type a command. I automatically route people, events, meals,
            habits, and learnings into your Second Brain.
          </p>
        </div>

        {/* Conversation / Organized Command Feed */}
        {entries.length > 0 ? (
          <div className="rounded-panel ember-glass p-4 sm:p-5 flex flex-col gap-3 max-h-[42vh] overflow-y-auto">
            {entries.map((entry) => (
              <div
                key={entry.id}
                className={`p-3.5 rounded-inner border flex flex-col gap-2 ${
                  entry.role === "user"
                    ? "bg-glass-hover/70 border-rim-active ml-8"
                    : entry.role === "error"
                    ? "bg-rose-soft border-rose/40 mr-8"
                    : "bg-canvas/65 border-rim mr-8"
                }`}
              >
                <div className="flex items-center justify-between font-sans text-ui-11 uppercase tracking-[0.08em] text-text-md">
                  <span>
                    {entry.role === "user"
                      ? entry.inputType === "audio"
                        ? "You (Voice)"
                        : "You"
                      : entry.role === "error"
                      ? "Notice"
                      : "Habotix AI"}
                  </span>
                  <span className="tabular-nums">{entry.timestamp}</span>
                </div>

                <p className="font-sans text-ui-14 text-text-hi">{entry.text}</p>

                {entry.modifications && entry.modifications.length > 0 ? (
                  <div className="flex flex-wrap gap-2 pt-1">
                    {entry.modifications.map((mod, idx) => {
                      const target = TABLE_ROUTE_MAP[mod.table] ?? {
                        label: mod.table,
                        href: "/dashboard",
                      };
                      return (
                        <Link
                          key={`${mod.table}-${mod.rowId}-${idx}`}
                          href={target.href}
                          className="inline-flex items-center gap-1.5 px-3 py-1 rounded-pill bg-accent-soft border border-accent-30 font-sans text-ui-12 text-accent hover:bg-accent hover:text-accent-ink transition-colors"
                        >
                          <CheckCircle2 className="w-3.5 h-3.5" strokeWidth={1.8} />
                          <span>{mod.summary}</span>
                          <span className="opacity-75">· {target.label}</span>
                        </Link>
                      );
                    })}
                  </div>
                ) : null}
              </div>
            ))}
          </div>
        ) : null}

        {/* Primary Text + Voice Command Bar */}
        <form
          onSubmit={handleSubmit}
          className="rounded-panel liquid-search-panel p-2.5 flex flex-col gap-2.5"
        >
          <div className="flex items-center gap-2">
            {!isRecording ? (
              <button
                type="button"
                onClick={startRecording}
                disabled={isSending}
                aria-label="Record voice command"
                title="Record voice command"
                className="w-11 h-11 rounded-full liquid-icon text-accent flex items-center justify-center shrink-0 disabled:opacity-50"
              >
                <Mic className="w-5 h-5" strokeWidth={1.6} aria-hidden="true" />
              </button>
            ) : (
              <button
                type="button"
                onClick={stopRecording}
                aria-label="Stop recording"
                title="Stop recording"
                className="w-11 h-11 rounded-full liquid-icon text-accent ember-pulse flex items-center justify-center shrink-0"
              >
                <Square className="w-4 h-4 fill-current" aria-hidden="true" />
              </button>
            )}

            <input
              ref={inputRef}
              type="text"
              value={command}
              onChange={(e) => setCommand(e.target.value)}
              disabled={isSending || isRecording}
              placeholder={
                isRecording
                  ? `Listening (${formatElapsed(elapsedSeconds)})...`
                  : "Type a command (e.g., Met Priya today, 500 kcal lunch, Hackathon next Friday)..."
              }
              className="flex-1 h-11 px-2 bg-transparent font-sans text-ui-14 text-text-hi placeholder:text-text-md focus:outline-none disabled:opacity-60"
            />

            <button
              type="submit"
              disabled={isSending || isRecording || (!command.trim() && !audioBlob)}
              aria-label="Send command"
              className="h-11 px-5 rounded-pill bg-accent text-accent-ink shadow-amber hover:bg-accent-alt hover:-translate-y-0.5 transition-all duration-fast font-sans text-ui-13 font-semibold inline-flex items-center gap-1.5 disabled:opacity-45 disabled:hover:translate-y-0 shrink-0"
            >
              {isSending ? (
                <>
                  <Loader2 className="w-4 h-4 animate-spin" aria-hidden="true" />
                  <span>Organizing</span>
                </>
              ) : (
                <>
                  <span>Send</span>
                  <ArrowRight className="w-4 h-4" strokeWidth={1.8} aria-hidden="true" />
                </>
              )}
            </button>
          </div>

          {isRecording && (
            <div className="px-3 pb-1 flex items-center justify-between gap-3">
              <div className="flex items-center gap-1 h-5 flex-1">
                {audioLevels.map((lvl, idx) => (
                  <span
                    key={idx}
                    className="flex-1 rounded-full bg-accent transition-all duration-75"
                    style={{ height: `${Math.round(lvl * 20)}px` }}
                  />
                ))}
              </div>
              <span className="font-sans text-ui-12 text-accent tabular-nums">
                {formatElapsed(elapsedSeconds)}
              </span>
            </div>
          )}

          {audioPreviewUrl && !isRecording && (
            <div className="px-2 pt-1 border-t border-rim flex items-center justify-between gap-2">
              <audio controls src={audioPreviewUrl} className="h-8 flex-1" />
              <button
                type="button"
                onClick={clearAudio}
                aria-label="Discard audio"
                className="w-8 h-8 rounded-full flex items-center justify-center text-text-md hover:text-rose"
              >
                <Trash2 className="w-4 h-4" strokeWidth={1.6} />
              </button>
            </div>
          )}
        </form>
      </div>
    </div>
  );
}
