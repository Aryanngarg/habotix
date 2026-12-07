"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import {
  Bookmark,
  Check,
  Copy,
  Globe,
  Mic,
  Pause,
  Play,
  RotateCcw,
  RotateCw,
  Share2,
  Sparkles,
  Square,
  X,
} from "lucide-react";
import { useLumen } from "@/components/lumen/LumenContext";
import { SegmentedControl } from "@/components/lumen/LumenPrimitives";
import type { TranscriptLine } from "@/lib/lumen-data";

const SAMPLE_TRANSCRIPT: TranscriptLine[] = [
  {
    id: "vt-1",
    speaker: "Speaker 1",
    initials: "NR",
    time: "00:14",
    seconds: 14,
    text: "Let's keep the smoked-glass panels over the ember fire wallpaper with one glowing amber signal.",
  },
  {
    id: "vt-2",
    speaker: "Speaker 2",
    initials: "MC",
    time: "00:49",
    seconds: 49,
    text: "And for Friday's AI sprint, we should turn this voice memo directly into tasks and link Cherry Blossom.",
  },
  {
    id: "vt-3",
    speaker: "Speaker 1",
    initials: "NR",
    time: "01:32",
    seconds: 92,
    text: "Action items: benchmark local SQLite latency and draft the launch post before Thursday evening.",
  },
  {
    id: "vt-4",
    speaker: "Speaker 2",
    initials: "MC",
    time: "02:18",
    seconds: 138,
    text: "Got it—I'll share the evaluation harness right after our 18:30 deep focus block.",
  },
];

const SCRUBBER_BARS = [
  24, 42, 68, 54, 82, 95, 62, 44, 78, 90, 56, 38, 72, 86, 64, 48, 88, 94, 58,
  40, 74, 62, 50, 84, 70, 46, 64, 78, 52, 36, 68, 44,
];

function formatTimer(totalSeconds: number): string {
  const mins = Math.floor(totalSeconds / 60)
    .toString()
    .padStart(2, "0");
  const secs = (totalSeconds % 60).toString().padStart(2, "0");
  return `${mins}:${secs}`;
}

export function VoiceCaptureModal() {
  const {
    isVoiceOpen,
    voiceTab,
    openVoiceCapture,
    closeVoiceCapture,
    addTask,
    addNote,
    showToast,
  } = useLumen();

  const [isRecording, setIsRecording] = useState(false);
  const [isPaused, setIsPaused] = useState(false);
  const [elapsedSeconds, setElapsedSeconds] = useState(194);
  const [language, setLanguage] = useState("English");
  const [bookmarks, setBookmarks] = useState<string[]>(["01", "Notes"]);
  const [waveBars, setWaveBars] = useState<number[]>(() =>
    Array.from({ length: 24 }, (_, i) => 20 + ((i * 17) % 60))
  );

  const [transcriptLines] = useState<TranscriptLine[]>(SAMPLE_TRANSCRIPT);
  const [activeLineIdx, setActiveLineIdx] = useState(1);
  const [isPlayingBack, setIsPlayingBack] = useState(false);
  const [scrubberPct, setScrubberPct] = useState(38);
  const [tasksExtracted, setTasksExtracted] = useState(false);

  const mediaStreamRef = useRef<MediaStream | null>(null);
  const audioCtxRef = useRef<AudioContext | null>(null);
  const rafRef = useRef<number | null>(null);

  const stopHardwareMic = useCallback(() => {
    if (rafRef.current !== null) {
      window.cancelAnimationFrame(rafRef.current);
      rafRef.current = null;
    }
    if (mediaStreamRef.current) {
      mediaStreamRef.current.getTracks().forEach((t) => t.stop());
      mediaStreamRef.current = null;
    }
    if (audioCtxRef.current) {
      void audioCtxRef.current.close().catch(() => undefined);
      audioCtxRef.current = null;
    }
  }, []);

  useEffect(() => {
    if (!isVoiceOpen) {
      stopHardwareMic();
      setIsRecording(false);
      setIsPaused(false);
      setIsPlayingBack(false);
    }
  }, [isVoiceOpen, stopHardwareMic]);

  useEffect(() => {
    if (!isRecording || isPaused) return;
    const interval = window.setInterval(() => {
      setElapsedSeconds((prev) => prev + 1);
      setWaveBars((prev) =>
        prev.map((_, idx) =>
          18 + Math.round(Math.abs(Math.sin(Date.now() / 180 + idx)) * 74)
        )
      );
    }, 1000);
    return () => window.clearInterval(interval);
  }, [isRecording, isPaused]);

  useEffect(() => {
    if (!isPlayingBack) return;
    const interval = window.setInterval(() => {
      setScrubberPct((prev) => (prev >= 100 ? 0 : prev + 3));
    }, 350);
    return () => window.clearInterval(interval);
  }, [isPlayingBack]);

  const startRecording = async () => {
    setTasksExtracted(false);
    setElapsedSeconds(0);
    setIsRecording(true);
    setIsPaused(false);

    try {
      if (navigator.mediaDevices?.getUserMedia) {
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

        const tickWave = () => {
          analyser.getByteFrequencyData(data);
          setWaveBars(
            Array.from({ length: 24 }, (_, idx) => {
              const v = data[idx % data.length] ?? 0;
              return Math.max(16, Math.min(96, Math.round((v / 255) * 100)));
            })
          );
          rafRef.current = window.requestAnimationFrame(tickWave);
        };
        rafRef.current = window.requestAnimationFrame(tickWave);
      }
    } catch {
      // Fallback to simulated waveform
    }
  };

  const finishRecording = () => {
    stopHardwareMic();
    setIsRecording(false);
    setIsPaused(false);
    openVoiceCapture("transcript");
    showToast("Voice captured · Transcript ready");
  };

  const handleAddBookmark = () => {
    const label = formatTimer(elapsedSeconds);
    if (!bookmarks.includes(label)) {
      setBookmarks((prev) => [...prev, label]);
    }
    showToast(`Flagged moment at ${label}`);
  };

  const handleCopyTranscript = async () => {
    const text = transcriptLines
      .map((l) => `[${l.time}] ${l.speaker}: ${l.text}`)
      .join("\n");
    try {
      await navigator.clipboard.writeText(text);
    } catch {
      // Clipboard fallback
    }
    showToast("Transcript copied");
  };

  const handleCreateTasks = () => {
    addTask({
      title: "Benchmark local SQLite retrieval latency",
      status: "Planned",
      priority: "High",
      dueDate: "Dec 11, 2026",
      duration: "45m",
      noteLink: "Cherry Blossom",
      location: "Voice Capture",
      assignees: ["noa", "maya"],
    });
    addTask({
      title: "Draft launch post before Thursday evening",
      status: "In progress",
      priority: "Med",
      dueDate: "Dec 10, 2026",
      duration: "50m",
      noteLink: "Voice-First Workflows",
      location: "Studio Desk",
      assignees: ["noa"],
    });
    addNote({
      title: "Voice Note: Sprint Sync",
      folder: "Research",
      tags: ["#Research", "#Think"],
      preview: transcriptLines.map((l) => l.text).join(" "),
      transcript: transcriptLines,
    });
    setTasksExtracted(true);
    showToast("Created 2 tasks & saved transcript note");
  };

  if (!isVoiceOpen) return null;

  const activeTicks = Math.max(1, elapsedSeconds % 60 || (elapsedSeconds > 0 ? 60 : 0));

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="Voice Capture"
      onClick={closeVoiceCapture}
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-canvas/80 backdrop-blur-md"
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className="w-full max-w-4xl rounded-panel ember-glass overflow-hidden"
      >
        <div className="flex flex-wrap items-center justify-between gap-3 px-6 py-4 border-b border-rim">
          <div className="flex items-center gap-3">
            <span
              className={`w-9 h-9 rounded-full bg-accent text-accent-ink flex items-center justify-center shadow-amber ${
                isRecording && !isPaused ? "ember-pulse" : ""
              }`}
            >
              <Mic className="w-4 h-4" strokeWidth={1.8} aria-hidden="true" />
            </span>
            <div>
              <h2 className="font-serif text-display-24 text-text-hi">
                Voice <span className="italic text-accent">Capture</span>
              </h2>
              <p className="font-sans text-ui-12 text-text-md">
                Voice → transcript → summary → tasks, automatically
              </p>
            </div>
          </div>

          <div className="flex items-center gap-3">
            <SegmentedControl
              ariaLabel="Voice capture mode"
              value={voiceTab}
              onChange={(tab) => openVoiceCapture(tab)}
              options={[
                { id: "record", label: "Dial & Record" },
                { id: "transcript", label: "Transcript" },
              ]}
            />
            <button
              type="button"
              onClick={closeVoiceCapture}
              aria-label="Close voice capture"
              className="w-10 h-10 rounded-full ember-glass flex items-center justify-center text-text-md hover:text-text-hi"
            >
              <X className="w-4 h-4" strokeWidth={1.6} aria-hidden="true" />
            </button>
          </div>
        </div>

        {voiceTab === "record" ? (
          <div className="grid grid-cols-1 md:grid-cols-12 gap-6 p-6 items-center">
            <div className="md:col-span-6 rounded-panel ember-cover-fire border border-rim p-8 flex flex-col items-center justify-center gap-6 relative overflow-hidden">
              <div className="ember-noise absolute inset-0 pointer-events-none" />

              <div className="relative w-52 h-52 flex items-center justify-center">
                <svg
                  viewBox="0 0 220 220"
                  className="w-full h-full -rotate-90"
                  aria-hidden="true"
                >
                  {Array.from({ length: 60 }).map((_, idx) => {
                    const angle = (idx / 60) * 2 * Math.PI;
                    const x1 = 110 + Math.cos(angle) * 88;
                    const y1 = 110 + Math.sin(angle) * 88;
                    const x2 = 110 + Math.cos(angle) * 102;
                    const y2 = 110 + Math.sin(angle) * 102;
                    const lit = idx < activeTicks;
                    return (
                      <line
                        key={idx}
                        x1={x1}
                        y1={y1}
                        x2={x2}
                        y2={y2}
                        stroke={lit ? "#E4E4E7" : "rgba(161,161,170,0.22)"}
                        strokeWidth={lit ? 2.4 : 1.5}
                        strokeLinecap="round"
                      />
                    );
                  })}
                </svg>

                <div className="absolute inset-0 flex flex-col items-center justify-center">
                  <span className="font-serif text-display-44 text-text-hi tabular-nums">
                    {formatTimer(elapsedSeconds)}
                  </span>
                  <span className="font-sans text-ui-12 text-text-md">
                    {isRecording
                      ? isPaused
                        ? "Paused"
                        : "Recording live"
                      : "Ready to capture"}
                  </span>
                </div>
              </div>

              <div className="relative z-10 inline-flex items-center gap-2 p-1.5 rounded-pill ember-glass">
                <button
                  type="button"
                  onClick={() => {
                    stopHardwareMic();
                    setIsRecording(false);
                    setIsPaused(false);
                    setElapsedSeconds(0);
                  }}
                  aria-label="Reset recording"
                  className="w-10 h-10 rounded-full flex items-center justify-center text-text-md hover:text-text-hi hover:bg-glass-hover"
                >
                  <X className="w-4 h-4" strokeWidth={1.6} aria-hidden="true" />
                </button>

                {isRecording ? (
                  <button
                    type="button"
                    onClick={finishRecording}
                    aria-label="Stop and transcribe"
                    className="w-12 h-12 rounded-full bg-accent text-accent-ink shadow-amber flex items-center justify-center hover:opacity-95"
                  >
                    <Square className="w-4 h-4 fill-current" aria-hidden="true" />
                  </button>
                ) : (
                  <button
                    type="button"
                    onClick={startRecording}
                    aria-label="Start recording"
                    className="w-12 h-12 rounded-full bg-accent text-accent-ink shadow-amber flex items-center justify-center hover:opacity-95"
                  >
                    <Mic className="w-5 h-5" strokeWidth={1.8} aria-hidden="true" />
                  </button>
                )}

                <button
                  type="button"
                  onClick={() => {
                    if (!isRecording) {
                      openVoiceCapture("transcript");
                    } else {
                      setIsPaused((p) => !p);
                    }
                  }}
                  aria-label={isPaused ? "Resume recording" : "Pause recording"}
                  className="w-10 h-10 rounded-full flex items-center justify-center text-text-md hover:text-text-hi hover:bg-glass-hover"
                >
                  {isPaused ? (
                    <Play className="w-4 h-4" strokeWidth={1.6} aria-hidden="true" />
                  ) : (
                    <Pause className="w-4 h-4" strokeWidth={1.6} aria-hidden="true" />
                  )}
                </button>
              </div>
            </div>

            <div className="md:col-span-6 flex flex-col gap-5">
              <div className="flex items-center justify-between gap-3">
                <label className="inline-flex items-center gap-2 px-3 py-1.5 rounded-pill ember-glass font-sans text-ui-13 text-text-md">
                  <Globe className="w-4 h-4 text-text-md" strokeWidth={1.6} aria-hidden="true" />
                  <select
                    value={language}
                    onChange={(e) => setLanguage(e.target.value)}
                    aria-label="Capture language"
                    className="bg-transparent text-text-hi focus:outline-none cursor-pointer"
                  >
                    <option value="English" className="bg-canvas">English</option>
                    <option value="Hindi" className="bg-canvas">Hindi</option>
                    <option value="Spanish" className="bg-canvas">Spanish</option>
                  </select>
                </label>

                <button
                  type="button"
                  onClick={handleAddBookmark}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-pill ember-glass font-sans text-ui-12 text-text-md hover:text-text-hi"
                >
                  <Bookmark className="w-3.5 h-3.5 text-accent" strokeWidth={1.6} aria-hidden="true" />
                  <span>Flag moment</span>
                </button>
              </div>

              <div className="flex flex-wrap items-center gap-2">
                {bookmarks.map((mark) => (
                  <span
                    key={mark}
                    className="inline-flex items-center gap-1 px-2.5 py-1 rounded-pill bg-accent-soft border border-accent-30 font-sans text-ui-12 text-accent tabular-nums"
                  >
                    <Bookmark className="w-3 h-3" strokeWidth={1.6} aria-hidden="true" />
                    {mark}
                  </span>
                ))}
              </div>

              <div className="p-4 rounded-inner ember-glass flex flex-col gap-3">
                <div className="flex items-center justify-between">
                  <span className="font-sans text-ui-12 text-text-md">
                    Audio waveform
                  </span>
                  <span className="font-sans text-ui-12 text-text-md tabular-nums">
                    48 kHz · Stereo
                  </span>
                </div>
                <div className="h-20 flex items-center justify-between gap-1">
                  {waveBars.map((height, idx) => (
                    <span
                      key={idx}
                      className={`flex-1 rounded-full transition-all duration-150 ${
                        isRecording && !isPaused
                          ? idx % 3 === 0
                            ? "bg-accent"
                            : "bg-accent-60"
                          : "bg-rim-active"
                      }`}
                      style={{ height: `${height}%` }}
                    />
                  ))}
                </div>
              </div>

              <div className="flex items-center justify-between gap-3 pt-2">
                <span className="font-sans text-ui-12 text-text-md">
                  Stop recording to open transcript &amp; task extraction
                </span>
                <button
                  type="button"
                  onClick={() => openVoiceCapture("transcript")}
                  className="px-4 py-2 rounded-pill ember-glass hover:border-rim-active font-sans text-ui-13 font-medium text-text-hi whitespace-nowrap"
                >
                  View Transcript
                </button>
              </div>
            </div>
          </div>
        ) : (
          <div className="p-6 flex flex-col gap-5">
            <div className="flex flex-col gap-3 max-h-72 overflow-y-auto pr-1">
              {transcriptLines.map((line, idx) => {
                const isActive = idx === activeLineIdx;
                const isUpcoming = idx > activeLineIdx;
                return (
                  <button
                    key={line.id}
                    type="button"
                    onClick={() => setActiveLineIdx(idx)}
                    className={`w-full text-left p-4 rounded-inner border transition-all duration-lumen ease-lumen flex items-start gap-3 ${
                      isActive
                        ? "bg-glass-hover border-rim-active"
                        : "border-rim bg-canvas/45 hover:bg-glass-hover/60"
                    }`}
                  >
                    <span className="w-7 h-7 rounded-full bg-glass-hover border border-rim text-text-hi flex items-center justify-center font-sans text-[11px] font-medium shrink-0">
                      {line.initials}
                    </span>
                    <div className="flex-1 min-w-0 flex flex-col gap-1">
                      <div className="flex items-center justify-between gap-2">
                        <span className="font-sans text-ui-12 font-medium text-text-md">
                          {line.speaker}
                        </span>
                        <span className="font-sans text-ui-12 text-text-md tabular-nums">
                          {line.time}
                        </span>
                      </div>
                      <p
                        className={`font-sans text-ui-14 ${
                          isActive
                            ? "text-text-hi"
                            : isUpcoming
                            ? "text-text-md/65"
                            : "text-text-md"
                        }`}
                      >
                        {line.text}
                      </p>
                    </div>
                  </button>
                );
              })}
            </div>

            <div className="p-4 rounded-inner ember-glass flex flex-col gap-3">
              <div className="flex items-center gap-3">
                <button
                  type="button"
                  onClick={() => setScrubberPct((p) => Math.max(0, p - 15))}
                  aria-label="Skip back 10 seconds"
                  className="w-8 h-8 rounded-full flex items-center justify-center text-text-md hover:text-text-hi"
                >
                  <RotateCcw className="w-4 h-4" strokeWidth={1.6} aria-hidden="true" />
                </button>
                <button
                  type="button"
                  onClick={() => setIsPlayingBack((p) => !p)}
                  aria-label={isPlayingBack ? "Pause playback" : "Play playback"}
                  className="w-9 h-9 rounded-full bg-accent text-accent-ink shadow-amber flex items-center justify-center shrink-0"
                >
                  {isPlayingBack ? (
                    <Pause className="w-4 h-4" strokeWidth={1.8} aria-hidden="true" />
                  ) : (
                    <Play className="w-4 h-4 ml-0.5" strokeWidth={1.8} aria-hidden="true" />
                  )}
                </button>
                <button
                  type="button"
                  onClick={() => setScrubberPct((p) => Math.min(100, p + 15))}
                  aria-label="Skip forward 10 seconds"
                  className="w-8 h-8 rounded-full flex items-center justify-center text-text-md hover:text-text-hi"
                >
                  <RotateCw className="w-4 h-4" strokeWidth={1.6} aria-hidden="true" />
                </button>

                <div
                  className="flex-1 h-10 flex items-center gap-1 cursor-pointer"
                  onClick={(e) => {
                    const rect = e.currentTarget.getBoundingClientRect();
                    const pct = Math.round(
                      ((e.clientX - rect.left) / rect.width) * 100
                    );
                    setScrubberPct(Math.max(0, Math.min(100, pct)));
                  }}
                >
                  {SCRUBBER_BARS.map((h, i) => {
                    const barPct = (i / SCRUBBER_BARS.length) * 100;
                    const played = barPct <= scrubberPct;
                    return (
                      <span
                        key={i}
                        className={`flex-1 rounded-full transition-colors ${
                          played ? "bg-accent" : "bg-rim-active"
                        }`}
                        style={{ height: `${h}%` }}
                      />
                    );
                  })}
                </div>
                <span className="font-sans text-ui-12 text-text-md tabular-nums shrink-0">
                  {formatTimer(Math.round((scrubberPct / 100) * 194))} / 03:14
                </span>
              </div>
            </div>

            <div className="flex flex-wrap items-center justify-between gap-3">
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={handleCopyTranscript}
                  className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-pill ember-glass font-sans text-ui-13 text-text-md hover:text-text-hi"
                >
                  <Copy className="w-3.5 h-3.5" strokeWidth={1.6} aria-hidden="true" />
                  <span>Copy</span>
                </button>
                <button
                  type="button"
                  onClick={() => showToast("Share link copied")}
                  className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-pill ember-glass font-sans text-ui-13 text-text-md hover:text-text-hi"
                >
                  <Share2 className="w-3.5 h-3.5" strokeWidth={1.6} aria-hidden="true" />
                  <span>Share</span>
                </button>
              </div>

              <button
                type="button"
                onClick={handleCreateTasks}
                className="inline-flex items-center gap-2 px-5 py-2.5 rounded-pill bg-accent text-accent-ink font-sans text-ui-13 font-semibold shadow-amber hover:opacity-95 transition-opacity"
              >
                {tasksExtracted ? (
                  <>
                    <Check className="w-4 h-4" strokeWidth={2} aria-hidden="true" />
                    <span>Tasks Created</span>
                  </>
                ) : (
                  <>
                    <Sparkles className="w-4 h-4" strokeWidth={1.8} aria-hidden="true" />
                    <span>Create tasks from this</span>
                  </>
                )}
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
