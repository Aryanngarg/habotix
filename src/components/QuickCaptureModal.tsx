"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import {
  CheckCircle2,
  Loader2,
  Mic,
  Square,
  Trash2,
  X,
} from "lucide-react";

interface ModificationSummary {
  category: string;
  table: string;
  operation: "inserted" | "updated" | "matched";
  rowId: number;
  summary: string;
}

interface CaptureResultPayload {
  ok: boolean;
  date: string;
  inputType: "text" | "audio";
  transcript: string;
  modifications: ModificationSummary[];
}

interface QuickCaptureModalProps {
  isOpen: boolean;
  onClose: () => void;
}

const LEVEL_BAR_COUNT = 12;

function formatElapsed(seconds: number): string {
  const mins = Math.floor(seconds / 60)
    .toString()
    .padStart(2, "0");
  const secs = (seconds % 60).toString().padStart(2, "0");
  return `${mins}:${secs}`;
}

export function QuickCaptureModal({ isOpen, onClose }: QuickCaptureModalProps) {
  const router = useRouter();
  const [note, setNote] = useState("");
  const [isRecording, setIsRecording] = useState(false);
  const [elapsedSeconds, setElapsedSeconds] = useState(0);
  const [audioLevels, setAudioLevels] = useState<number[]>(
    () => Array(LEVEL_BAR_COUNT).fill(0.15)
  );
  const [audioBlob, setAudioBlob] = useState<Blob | null>(null);
  const [audioPreviewUrl, setAudioPreviewUrl] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [result, setResult] = useState<CaptureResultPayload | null>(null);

  const textareaRef = useRef<HTMLTextAreaElement>(null);
  const mediaRecorderRef = useRef<MediaRecorder | null>(null);
  const mediaStreamRef = useRef<MediaStream | null>(null);
  const audioContextRef = useRef<AudioContext | null>(null);
  const rafRef = useRef<number | null>(null);
  const timerRef = useRef<number | null>(null);
  const chunksRef = useRef<Blob[]>([]);

  const cleanupAudioResources = useCallback(() => {
    if (rafRef.current !== null) {
      window.cancelAnimationFrame(rafRef.current);
      rafRef.current = null;
    }
    if (timerRef.current !== null) {
      window.clearInterval(timerRef.current);
      timerRef.current = null;
    }
    if (mediaRecorderRef.current && mediaRecorderRef.current.state !== "inactive") {
      try {
        mediaRecorderRef.current.stop();
      } catch {
        // Ignore already stopped recorder
      }
    }
    mediaRecorderRef.current = null;

    if (mediaStreamRef.current) {
      mediaStreamRef.current.getTracks().forEach((track) => track.stop());
      mediaStreamRef.current = null;
    }
    if (audioContextRef.current) {
      void audioContextRef.current.close().catch(() => undefined);
      audioContextRef.current = null;
    }
    setIsRecording(false);
    setAudioLevels(Array(LEVEL_BAR_COUNT).fill(0.15));
  }, []);

  const clearRecordedClip = useCallback(() => {
    if (audioPreviewUrl) {
      URL.revokeObjectURL(audioPreviewUrl);
    }
    setAudioPreviewUrl(null);
    setAudioBlob(null);
    setElapsedSeconds(0);
  }, [audioPreviewUrl]);

  useEffect(() => {
    if (!isOpen) {
      cleanupAudioResources();
      if (audioPreviewUrl) {
        URL.revokeObjectURL(audioPreviewUrl);
      }
      setAudioPreviewUrl(null);
      setAudioBlob(null);
      setElapsedSeconds(0);
      setNote("");
      setErrorMsg(null);
      setResult(null);
      setIsSubmitting(false);
      return;
    }

    const focusTimer = window.setTimeout(() => {
      textareaRef.current?.focus();
    }, 10);
    return () => window.clearTimeout(focusTimer);
  }, [isOpen, cleanupAudioResources, audioPreviewUrl]);

  useEffect(() => {
    return () => {
      cleanupAudioResources();
    };
  }, [cleanupAudioResources]);

  const startRecording = async () => {
    setErrorMsg(null);
    setResult(null);
    clearRecordedClip();

    if (
      typeof window === "undefined" ||
      !navigator.mediaDevices?.getUserMedia ||
      typeof MediaRecorder === "undefined"
    ) {
      setErrorMsg("Audio recording is not supported in this browser.");
      return;
    }

    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      mediaStreamRef.current = stream;

      const AudioCtx =
        window.AudioContext ||
        (window as unknown as { webkitAudioContext: typeof AudioContext })
          .webkitAudioContext;
      const audioContext = new AudioCtx();
      audioContextRef.current = audioContext;

      const source = audioContext.createMediaStreamSource(stream);
      const analyser = audioContext.createAnalyser();
      analyser.fftSize = 64;
      source.connect(analyser);

      const dataArray = new Uint8Array(analyser.frequencyBinCount);
      const updateLevels = () => {
        analyser.getByteFrequencyData(dataArray);
        const nextLevels: number[] = [];
        const step = Math.max(1, Math.floor(dataArray.length / LEVEL_BAR_COUNT));
        for (let i = 0; i < LEVEL_BAR_COUNT; i++) {
          const val = dataArray[i * step] ?? 0;
          nextLevels.push(Math.max(0.15, Math.min(1, val / 200)));
        }
        setAudioLevels(nextLevels);
        rafRef.current = window.requestAnimationFrame(updateLevels);
      };
      rafRef.current = window.requestAnimationFrame(updateLevels);

      const preferredMime = MediaRecorder.isTypeSupported("audio/webm;codecs=opus")
        ? "audio/webm;codecs=opus"
        : MediaRecorder.isTypeSupported("audio/webm")
        ? "audio/webm"
        : "";

      const recorder = preferredMime
        ? new MediaRecorder(stream, { mimeType: preferredMime })
        : new MediaRecorder(stream);

      chunksRef.current = [];
      recorder.ondataavailable = (event) => {
        if (event.data.size > 0) {
          chunksRef.current.push(event.data);
        }
      };

      recorder.onstop = () => {
        const mimeType = recorder.mimeType || "audio/webm";
        const recorded = new Blob(chunksRef.current, { type: mimeType });
        if (recorded.size > 0) {
          setAudioBlob(recorded);
          setAudioPreviewUrl(URL.createObjectURL(recorded));
        }
        chunksRef.current = [];
      };

      mediaRecorderRef.current = recorder;
      recorder.start(250);
      setIsRecording(true);
      setElapsedSeconds(0);
      timerRef.current = window.setInterval(() => {
        setElapsedSeconds((prev) => prev + 1);
      }, 1000);
    } catch (error) {
      cleanupAudioResources();
      setErrorMsg(
        error instanceof Error
          ? error.message
          : "Microphone access was denied or unavailable."
      );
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
    if (mediaRecorderRef.current && mediaRecorderRef.current.state !== "inactive") {
      mediaRecorderRef.current.stop();
    }
    if (mediaStreamRef.current) {
      mediaStreamRef.current.getTracks().forEach((track) => track.stop());
      mediaStreamRef.current = null;
    }
    if (audioContextRef.current) {
      void audioContextRef.current.close().catch(() => undefined);
      audioContextRef.current = null;
    }
    setIsRecording(false);
    setAudioLevels(Array(LEVEL_BAR_COUNT).fill(0.15));
  };

  if (!isOpen) return null;

  const canSubmit = !isRecording && !isSubmitting && (Boolean(note.trim()) || Boolean(audioBlob));

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!canSubmit) return;

    setIsSubmitting(true);
    setErrorMsg(null);
    setResult(null);

    try {
      let response: Response;
      if (audioBlob) {
        const formData = new FormData();
        formData.append("audio", audioBlob, "quick-capture.webm");
        if (note.trim()) {
          formData.append("text", note.trim());
        }
        response = await fetch("/api/quick-capture", {
          method: "POST",
          body: formData,
        });
      } else {
        response = await fetch("/api/quick-capture", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ text: note.trim() }),
        });
      }

      const data = (await response.json()) as CaptureResultPayload & {
        error?: string;
      };

      if (!response.ok) {
        setErrorMsg(data.error || "Failed to process Quick Capture.");
        return;
      }

      setResult(data);
      setNote("");
      clearRecordedClip();
      router.refresh();
    } catch (error) {
      setErrorMsg(
        error instanceof Error ? error.message : "Network error while saving note."
      );
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="quick-capture-title"
      className="fixed inset-0 z-50 flex items-start justify-center bg-light-primary/30 dark:bg-dark-primary-container/60 pt-20 px-gutter-md"
      onClick={onClose}
    >
      <form
        onSubmit={handleSubmit}
        onClick={(e) => e.stopPropagation()}
        className="w-full max-w-lg rounded-lg border border-light-outline-variant dark:border-dark-outline-variant bg-light-surface-container-lowest dark:bg-dark-surface-container-low shadow-surface-modal overflow-hidden p-gutter-lg flex flex-col gap-gutter-md"
      >
        {/* Header */}
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-gutter-sm">
            <span className="w-7 h-7 rounded bg-light-secondary dark:bg-dark-secondary text-light-on-secondary dark:text-dark-on-secondary flex items-center justify-center shrink-0">
              <Mic className="w-4 h-4" aria-hidden="true" />
            </span>
            <div>
              <h2
                id="quick-capture-title"
                className="font-title text-title-md text-light-on-surface dark:text-dark-on-surface"
              >
                Quick Voice / Text Capture
              </h2>
              <p className="font-label text-label-sm text-light-on-surface-variant dark:text-dark-on-surface-variant">
                Gemini auto-routes entries into SQLite tables
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close capture"
            className="inline-flex items-center justify-center w-7 h-7 rounded text-light-on-surface-variant dark:text-dark-on-surface-variant hover:bg-light-surface-container dark:hover:bg-dark-surface-container transition-colors duration-state-change ease-state-change"
          >
            <X className="w-4 h-4" aria-hidden="true" />
          </button>
        </div>

        {/* Text Input */}
        <textarea
          ref={textareaRef}
          rows={4}
          value={note}
          onChange={(e) => setNote(e.target.value)}
          disabled={isSubmitting}
          placeholder="e.g., Met Maya Chen from VectorGrid today. Scheduling a hackathon sync next Friday. Also had 450 kcal paneer bhurji + creatine."
          className="w-full rounded border border-light-outline-variant dark:border-dark-outline-variant bg-light-surface-container-low dark:bg-dark-surface-container text-body-md text-light-on-surface dark:text-dark-on-surface placeholder-light-on-surface-variant dark:placeholder-dark-on-surface-variant p-gutter-sm focus:outline-none focus:ring-2 focus:ring-light-secondary dark:focus:ring-dark-secondary disabled:opacity-60"
        />

        {/* Web Audio Microphone Recorder Bar */}
        <div className="p-gutter-sm rounded border border-light-outline-variant dark:border-dark-outline-variant bg-light-surface-container-low dark:bg-dark-surface-container flex flex-col gap-gutter-sm">
          <div className="flex items-center justify-between gap-gutter-sm">
            {!isRecording ? (
              <button
                type="button"
                onClick={startRecording}
                disabled={isSubmitting}
                className="inline-flex items-center gap-gutter-xs px-gutter-sm py-1 rounded border border-light-outline-variant dark:border-dark-outline-variant bg-light-surface-container-lowest dark:bg-dark-surface-container-lowest text-light-on-surface dark:text-dark-on-surface hover:bg-light-surface-container dark:hover:bg-dark-surface-container-high font-label text-label-lg transition-colors duration-state-change ease-state-change disabled:opacity-50"
              >
                <Mic className="w-3.5 h-3.5 text-light-secondary dark:text-dark-secondary" aria-hidden="true" />
                <span>{audioBlob ? "Re-record Voice" : "Record Voice"}</span>
              </button>
            ) : (
              <button
                type="button"
                onClick={stopRecording}
                className="inline-flex items-center gap-gutter-xs px-gutter-sm py-1 rounded bg-light-error dark:bg-dark-error text-light-on-error dark:text-dark-on-error font-label text-label-lg transition-colors duration-state-change ease-state-change"
              >
                <Square className="w-3 h-3 fill-current" aria-hidden="true" />
                <span>Stop Recording</span>
              </button>
            )}

            <div className="flex items-center gap-gutter-sm">
              {/* Live Web Audio Level Meter */}
              <div
                aria-hidden="true"
                className="flex items-center gap-0.5 h-5"
              >
                {audioLevels.map((level, idx) => (
                  <span
                    key={idx}
                    className={`w-1 rounded-full transition-all duration-75 ${
                      isRecording
                        ? "bg-light-secondary dark:bg-dark-secondary"
                        : "bg-light-outline-variant dark:bg-dark-outline-variant"
                    }`}
                    style={{ height: `${Math.round(level * 20)}px` }}
                  />
                ))}
              </div>
              <span className="font-mono text-mono-sm text-light-on-surface-variant dark:text-dark-on-surface-variant tabular-nums">
                {formatElapsed(elapsedSeconds)}
              </span>
            </div>
          </div>

          {audioPreviewUrl && !isRecording && (
            <div className="flex items-center justify-between gap-gutter-sm pt-gutter-xs border-t border-light-outline-variant dark:border-dark-outline-variant">
              <audio
                controls
                src={audioPreviewUrl}
                className="h-8 flex-1 min-w-0"
              />
              <button
                type="button"
                onClick={clearRecordedClip}
                aria-label="Discard audio recording"
                className="inline-flex items-center justify-center w-7 h-7 rounded text-light-on-surface-variant dark:text-dark-on-surface-variant hover:text-light-error dark:hover:text-dark-error hover:bg-light-surface-container dark:hover:bg-dark-surface-container-high"
              >
                <Trash2 className="w-3.5 h-3.5" aria-hidden="true" />
              </button>
            </div>
          )}
        </div>

        {/* Error Feedback */}
        {errorMsg && (
          <div
            role="alert"
            className="p-gutter-sm rounded border border-light-error/40 dark:border-dark-error/40 bg-light-error-container/40 dark:bg-dark-error-container/40 font-body text-body-sm text-light-on-error-container dark:text-dark-on-error-container"
          >
            {errorMsg}
          </div>
        )}

        {/* Ingestion Confirmation */}
        {result && (
          <div className="p-gutter-sm rounded border border-light-outline-variant dark:border-dark-outline-variant bg-light-surface-container-low dark:bg-dark-surface-container flex flex-col gap-gutter-xs">
            <div className="flex items-center gap-gutter-xs text-success">
              <CheckCircle2 className="w-4 h-4 shrink-0" aria-hidden="true" />
              <span className="font-label text-label-lg">
                Captured ({result.modifications.length} change
                {result.modifications.length === 1 ? "" : "s"})
              </span>
            </div>
            {result.transcript && (
              <p className="font-body text-body-sm text-light-on-surface-variant dark:text-dark-on-surface-variant">
                “{result.transcript}”
              </p>
            )}
            <ul className="flex flex-col gap-1 pt-gutter-xs">
              {result.modifications.map((mod, idx) => (
                <li
                  key={`${mod.table}-${mod.rowId}-${idx}`}
                  className="flex items-center justify-between gap-gutter-sm font-mono text-mono-sm text-light-on-surface dark:text-dark-on-surface"
                >
                  <span className="truncate">{mod.summary}</span>
                  <span className="px-1.5 py-0.5 rounded-sm bg-light-surface-container-lowest dark:bg-dark-surface-container-lowest border border-light-outline-variant dark:border-dark-outline-variant text-light-on-surface-variant dark:text-dark-on-surface-variant shrink-0">
                    {mod.table}#{mod.rowId}
                  </span>
                </li>
              ))}
            </ul>
          </div>
        )}

        {/* Footer Actions */}
        <div className="flex items-center justify-between gap-gutter-sm">
          <span className="font-mono text-mono-sm text-light-on-surface-variant dark:text-dark-on-surface-variant">
            {isSubmitting ? "Parsing via Gemini..." : "Supports text or voice"}
          </span>
          <div className="flex items-center gap-gutter-sm">
            <button
              type="button"
              onClick={onClose}
              className="px-gutter-md py-gutter-xs rounded border border-light-outline-variant dark:border-dark-outline-variant font-label text-label-lg text-light-on-surface dark:text-dark-on-surface hover:bg-light-surface-container-low dark:hover:bg-dark-surface-container transition-colors duration-state-change ease-state-change"
            >
              {result ? "Done" : "Cancel"}
            </button>
            <button
              type="submit"
              disabled={!canSubmit}
              className="inline-flex items-center gap-gutter-xs px-gutter-md py-gutter-xs rounded bg-light-secondary dark:bg-dark-secondary text-light-on-secondary dark:text-dark-on-secondary hover:bg-light-secondary-container dark:hover:bg-dark-secondary-container disabled:opacity-50 font-label text-label-lg transition-colors duration-state-change ease-state-change"
            >
              {isSubmitting ? (
                <>
                  <Loader2 className="w-3.5 h-3.5 animate-spin" aria-hidden="true" />
                  <span>Ingesting...</span>
                </>
              ) : (
                <span>Ingest Note</span>
              )}
            </button>
          </div>
        </div>
      </form>
    </div>
  );
}
