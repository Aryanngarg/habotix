"use client";

import { useState } from "react";
import { Archive, Calendar, Trophy } from "lucide-react";
import type { EventsFilteredPayload, EventWithPersonRow } from "@/lib/dashboard";

type EventsTab = "upcoming" | "archive";

function getInitials(name: string): string {
  return name
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0]?.toUpperCase() ?? "")
    .join("");
}

function EventCard({ event }: { event: EventWithPersonRow }) {
  const isUpcoming = event.status === "Upcoming";

  return (
    <article className="h-full p-5 rounded-panel ember-glass-interactive flex flex-col justify-between gap-4">
      <div className="flex flex-col gap-3">
        <div className="flex items-center justify-between gap-2">
          <span className="px-2.5 py-0.5 rounded-pill border border-rim font-sans text-ui-12 text-text-md tabular-nums">
            {event.event_date.slice(0, 10)}
          </span>
          <div className="flex items-center gap-1.5">
            <span className="px-2.5 py-0.5 rounded-pill border border-rim font-sans text-ui-11 text-text-md">
              {event.type}
            </span>
            <span
              className={`px-2.5 py-0.5 rounded-pill font-sans text-ui-11 font-medium ${
                isUpcoming
                  ? "bg-accent-soft text-accent border border-accent-30"
                  : "bg-accent text-accent-ink"
              }`}
            >
              {event.status}
            </span>
          </div>
        </div>

        <h3 className="font-serif text-display-24 text-text-hi">
          {event.title}
        </h3>

        {event.project_topic ? (
          <p className="font-sans text-ui-13 text-text-md">
            Topic: {event.project_topic}
          </p>
        ) : null}

        {event.notes ? (
          <p className="font-sans text-ui-12 text-text-md">{event.notes}</p>
        ) : null}
      </div>

      <div className="pt-3 border-t border-rim flex items-center justify-between gap-2">
        {event.person_name ? (
          <div className="flex items-center gap-2 min-w-0">
            <span className="w-7 h-7 rounded-full bg-glass-hover border border-rim text-text-hi flex items-center justify-center shrink-0 font-sans text-[11px] font-medium">
              {getInitials(event.person_name)}
            </span>
            <span className="font-sans text-ui-13 text-text-hi truncate">
              {event.person_name}
            </span>
          </div>
        ) : (
          <span className="font-sans text-ui-12 text-text-md">
            No linked contact
          </span>
        )}
        <span className="font-sans text-ui-12 text-text-md truncate">
          {event.person_company ?? event.type}
        </span>
      </div>
    </article>
  );
}

export function EventsClient({ data }: { data: EventsFilteredPayload }) {
  const [activeTab, setActiveTab] = useState<EventsTab>("upcoming");
  const visibleEvents =
    activeTab === "upcoming" ? data.upcoming : data.pastArchive;

  return (
    <div className="flex flex-col gap-6">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <span className="font-sans text-ui-11 uppercase tracking-[0.08em] text-text-md">
            SQLite · events_meetings
          </span>
          <h1 className="font-serif text-display-32 sm:text-display-44 text-text-hi">
            Hackathons &amp; <span className="italic text-accent">Meetings</span>
          </h1>
        </div>

        <div
          role="tablist"
          aria-label="Event timeframe"
          className="inline-flex items-center p-1 rounded-pill ember-glass gap-1"
        >
          <button
            role="tab"
            type="button"
            aria-selected={activeTab === "upcoming"}
            onClick={() => setActiveTab("upcoming")}
            className={`inline-flex items-center gap-1.5 px-4 py-1.5 rounded-pill font-sans text-ui-13 font-medium border transition-colors ${
              activeTab === "upcoming"
                ? "bg-glass-hover border-rim-active text-text-hi"
                : "border-transparent text-text-md hover:text-text-hi"
            }`}
          >
            <Calendar className="w-4 h-4 text-accent" strokeWidth={1.6} />
            <span>Upcoming</span>
            <span className="text-ui-12 tabular-nums">({data.upcoming.length})</span>
          </button>

          <button
            role="tab"
            type="button"
            aria-selected={activeTab === "archive"}
            onClick={() => setActiveTab("archive")}
            className={`inline-flex items-center gap-1.5 px-4 py-1.5 rounded-pill font-sans text-ui-13 font-medium border transition-colors ${
              activeTab === "archive"
                ? "bg-glass-hover border-rim-active text-text-hi"
                : "border-transparent text-text-md hover:text-text-hi"
            }`}
          >
            <Archive className="w-4 h-4" strokeWidth={1.6} />
            <span>Past Archive</span>
            <span className="text-ui-12 tabular-nums">
              ({data.pastArchive.length})
            </span>
          </button>
        </div>
      </div>

      {visibleEvents.length === 0 ? (
        <div className="p-10 rounded-panel ember-glass flex flex-col items-center justify-center gap-2 text-center">
          <Trophy className="w-5 h-5 text-accent" strokeWidth={1.6} />
          <p className="font-serif text-display-24 text-text-hi">
            No {activeTab === "upcoming" ? "upcoming events" : "archived events"} yet
          </p>
          <p className="font-sans text-ui-13 text-text-md">
            Dictate or type an event on Home to organize it here automatically.
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 items-stretch">
          {visibleEvents.map((event) => (
            <EventCard key={event.id} event={event} />
          ))}
        </div>
      )}
    </div>
  );
}
