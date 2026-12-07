"use client";

import { useState } from "react";
import { Calendar as CalendarIcon, Check, Clock } from "lucide-react";
import { useLumen } from "@/components/lumen/LumenContext";
import { SegmentedControl } from "@/components/lumen/LumenPrimitives";
import { FOCUS_DATES, FOCUS_SLOTS } from "@/lib/lumen-data";

type FocusMode = "focus-25" | "deep-50";
type BookingState = "idle" | "booked" | "calendar-added";

export default function CalendarPage() {
  const { showToast } = useLumen();
  const [selectedDateId, setSelectedDateId] = useState(FOCUS_DATES[3].id);
  const [selectedSlot, setSelectedSlot] = useState("18:30");
  const [mode, setMode] = useState<FocusMode>("deep-50");
  const [bookingState, setBookingState] = useState<BookingState>("idle");

  const activeDate =
    FOCUS_DATES.find((d) => d.id === selectedDateId) ?? FOCUS_DATES[0];

  const handleBook = () => {
    if (bookingState === "idle") {
      setBookingState("booked");
      showToast(`Booked ${mode === "deep-50" ? "Deep 50m" : "Focus 25m"} at ${selectedSlot}`);
    } else if (bookingState === "booked") {
      setBookingState("calendar-added");
      showToast("Added to calendar");
    } else {
      setBookingState("idle");
    }
  };

  return (
    <div className="flex flex-col gap-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="font-serif text-display-32 sm:text-display-44 text-text-hi">
            Focus <span className="italic text-accent">Planner</span>
          </h1>
          <p className="font-sans text-ui-13 text-text-md">
            Reserve quiet deep-work blocks without calendar clutter.
          </p>
        </div>

        <SegmentedControl
          ariaLabel="Focus duration"
          value={mode}
          onChange={(next) => {
            setMode(next);
            setBookingState("idle");
          }}
          options={[
            { id: "focus-25", label: "Focus 25m" },
            { id: "deep-50", label: "Deep 50m" },
          ]}
        />
      </div>

      <div className="flex items-center gap-2.5 overflow-x-auto pb-1">
        {FOCUS_DATES.map((day) => {
          const active = day.id === selectedDateId;
          return (
            <button
              key={day.id}
              type="button"
              onClick={() => {
                setSelectedDateId(day.id);
                setBookingState("idle");
              }}
              className={`min-w-[78px] px-4 py-3 rounded-panel border flex flex-col items-center gap-1 transition-all duration-lumen ease-lumen ${
                active
                  ? "bg-accent text-accent-ink border-accent font-semibold shadow-amber"
                  : "ember-glass text-text-md hover:text-text-hi hover:border-rim-active"
              }`}
            >
              <span className="font-sans text-ui-12">{day.label}</span>
              <span className="font-serif text-display-24 tabular-nums">
                {day.dayNum}
              </span>
            </button>
          );
        })}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
        <div className="lg:col-span-7 rounded-panel ember-glass p-6 flex flex-col gap-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <Clock className="w-4 h-4 text-accent" strokeWidth={1.6} aria-hidden="true" />
              <h2 className="font-sans text-ui-14 font-semibold text-text-hi">
                Available time slots
              </h2>
            </div>
            <span className="font-sans text-ui-12 text-text-md">
              {mode === "deep-50" ? "50 min block" : "25 min block"}
            </span>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
            {FOCUS_SLOTS.map((slot) => {
              const selected = slot.time === selectedSlot && slot.available;
              return (
                <button
                  key={slot.time}
                  type="button"
                  disabled={!slot.available}
                  onClick={() => {
                    setSelectedSlot(slot.time);
                    setBookingState("idle");
                  }}
                  className={`h-12 px-4 rounded-pill border font-sans text-ui-13 font-medium tabular-nums flex items-center justify-center gap-1.5 transition-all duration-fast ${
                    !slot.available
                      ? "border-rim bg-canvas/40 text-text-md line-through opacity-45 cursor-not-allowed"
                      : selected
                      ? "bg-accent text-accent-ink border-accent font-semibold shadow-amber"
                      : "ember-glass text-text-hi hover:border-rim-active hover:bg-glass-hover"
                  }`}
                >
                  {selected ? (
                    <Check className="w-3.5 h-3.5" strokeWidth={2.2} aria-hidden="true" />
                  ) : null}
                  <span>{slot.time}</span>
                </button>
              );
            })}
          </div>
        </div>

        <div className="lg:col-span-5 rounded-panel ember-glass ember-cover-fire p-6 sm:p-7 flex flex-col justify-between gap-6 relative overflow-hidden">
          <div className="ember-noise absolute inset-0 pointer-events-none" />
          <div className="relative z-10 flex flex-col gap-2">
            <span className="font-sans text-ui-11 uppercase tracking-[0.08em] text-text-md">
              Focus Confirmation
            </span>
            <h2 className="font-serif text-display-32 text-text-hi leading-tight">
              {activeDate.full} at{" "}
              <span className="text-accent tabular-nums">{selectedSlot}</span>
            </h2>
            <p className="font-sans text-ui-13 text-text-md">
              {mode === "deep-50"
                ? "Deep 50m · Uninterrupted synthesis & writing"
                : "Focus 25m · Rapid review & inbox triage"}
            </p>
          </div>

          <div className="relative z-10 flex flex-col gap-3">
            <div className="flex items-center gap-2">
              <span
                className={`px-3 py-1 rounded-pill font-sans text-ui-12 font-medium border ${
                  bookingState !== "idle"
                    ? "bg-accent-soft border-accent-30 text-accent"
                    : "border-dashed border-rim-active text-text-md"
                }`}
              >
                {bookingState === "idle" ? "Pending confirmation" : "Booked"}
              </span>

              {bookingState === "calendar-added" ? (
                <span className="inline-flex items-center gap-1 px-3 py-1 rounded-pill bg-accent text-accent-ink font-sans text-ui-12 font-semibold">
                  <Check className="w-3 h-3" strokeWidth={2.2} aria-hidden="true" />
                  Added to calendar
                </span>
              ) : null}
            </div>

            <button
              type="button"
              onClick={handleBook}
              className="w-full h-12 rounded-pill bg-accent text-accent-ink font-sans text-ui-14 font-semibold shadow-amber inline-flex items-center justify-center gap-2 hover:opacity-95 transition-opacity"
            >
              <CalendarIcon className="w-4 h-4" strokeWidth={1.6} aria-hidden="true" />
              <span>
                {bookingState === "idle"
                  ? "Confirm Focus Block"
                  : bookingState === "booked"
                  ? "Add to Calendar"
                  : "Booked & Synced"}
              </span>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
