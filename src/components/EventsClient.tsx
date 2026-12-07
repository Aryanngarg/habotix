"use client";

import { useState } from "react";
import { Archive, Calendar, Trophy } from "lucide-react";
import { PageHeader } from "@/components/layout/PageHeader";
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
    <article className="h-full p-gutter-md rounded-md border border-light-outline-variant dark:border-dark-outline-variant bg-light-surface-container-low dark:bg-dark-surface-container-low flex flex-col justify-between gap-gutter-md">
      <div className="flex flex-col gap-gutter-sm">
        <div className="flex items-center justify-between gap-gutter-xs">
          <span className="px-gutter-xs py-0.5 rounded-sm bg-light-surface-container-lowest dark:bg-dark-surface-container-lowest border border-light-outline-variant dark:border-dark-outline-variant font-mono text-mono-sm text-light-on-surface-variant dark:text-dark-on-surface-variant tabular-nums">
            {event.event_date.slice(0, 10)}
          </span>
          <div className="flex items-center gap-gutter-xs">
            <span className="inline-flex items-center px-gutter-xs py-0.5 rounded-sm bg-light-surface-container-lowest dark:bg-dark-surface-container-lowest border border-light-outline-variant dark:border-dark-outline-variant font-label text-label-sm text-light-on-surface-variant dark:text-dark-on-surface-variant">
              {event.type}
            </span>
            <span
              className={`inline-flex items-center px-gutter-sm py-0.5 rounded-sm bg-light-surface-container-lowest dark:bg-dark-surface-container-lowest border border-light-outline-variant dark:border-dark-outline-variant font-label text-label-sm ${
                isUpcoming
                  ? "text-light-secondary dark:text-dark-secondary"
                  : "text-success"
              }`}
            >
              {event.status}
            </span>
          </div>
        </div>

        <h3 className="font-title text-title-md text-light-on-surface dark:text-dark-on-surface">
          {event.title}
        </h3>

        {event.project_topic ? (
          <p className="font-body text-body-sm text-light-on-surface-variant dark:text-dark-on-surface-variant">
            Topic: {event.project_topic}
          </p>
        ) : null}

        {event.notes ? (
          <p className="font-body text-body-sm text-light-on-surface-variant dark:text-dark-on-surface-variant">
            {event.notes}
          </p>
        ) : null}
      </div>

      <div className="pt-gutter-sm border-t border-light-outline-variant dark:border-dark-outline-variant flex items-center justify-between gap-gutter-sm">
        {event.person_name ? (
          <div className="flex items-center gap-gutter-xs min-w-0">
            <span className="w-6 h-6 rounded-full bg-light-primary dark:bg-dark-primary text-light-on-primary dark:text-dark-on-primary flex items-center justify-center shrink-0 font-label text-label-sm">
              {getInitials(event.person_name)}
            </span>
            <span className="font-label text-label-lg text-light-on-surface dark:text-dark-on-surface truncate">
              {event.person_name}
            </span>
          </div>
        ) : (
          <span className="font-label text-label-sm text-light-on-surface-variant dark:text-dark-on-surface-variant">
            No linked contact
          </span>
        )}
        <span className="font-label text-label-sm text-light-on-surface-variant dark:text-dark-on-surface-variant truncate">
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
    <div className="flex flex-col gap-gutter-xl">
      <PageHeader
        icon="events"
        title="Hackathons & Meetings"
        description="Upcoming sprints, technical syncs, and archived conversations linked to collaborators in your CRM."
      />

      {/* Tabbed Filter Bar */}
      <section aria-label="Events filter tabs" className="flex flex-col gap-gutter-md">
        <div className="flex flex-wrap items-center justify-between gap-gutter-md border-b border-light-outline-variant dark:border-dark-outline-variant">
          <div role="tablist" aria-label="Event timeframe" className="flex items-center gap-gutter-xs">
            <button
              role="tab"
              type="button"
              aria-selected={activeTab === "upcoming"}
              onClick={() => setActiveTab("upcoming")}
              className={`inline-flex items-center gap-gutter-xs px-gutter-md py-gutter-sm border-b-2 transition-colors duration-state-change ease-state-change ${
                activeTab === "upcoming"
                  ? "border-light-primary dark:border-dark-primary text-light-on-surface dark:text-dark-on-surface"
                  : "border-transparent text-light-on-surface-variant dark:text-dark-on-surface-variant hover:text-light-on-surface dark:hover:text-dark-on-surface hover:bg-light-surface-container-low dark:hover:bg-dark-surface-container-low rounded-t"
              }`}
            >
              <Calendar className="w-4 h-4" aria-hidden="true" />
              <span className="font-label text-label-lg">Upcoming</span>
              <span className="font-mono text-mono-sm text-light-on-surface-variant dark:text-dark-on-surface-variant tabular-nums">
                {data.upcoming.length}
              </span>
            </button>

            <button
              role="tab"
              type="button"
              aria-selected={activeTab === "archive"}
              onClick={() => setActiveTab("archive")}
              className={`inline-flex items-center gap-gutter-xs px-gutter-md py-gutter-sm border-b-2 transition-colors duration-state-change ease-state-change ${
                activeTab === "archive"
                  ? "border-light-primary dark:border-dark-primary text-light-on-surface dark:text-dark-on-surface"
                  : "border-transparent text-light-on-surface-variant dark:text-dark-on-surface-variant hover:text-light-on-surface dark:hover:text-dark-on-surface hover:bg-light-surface-container-low dark:hover:bg-dark-surface-container-low rounded-t"
              }`}
            >
              <Archive className="w-4 h-4" aria-hidden="true" />
              <span className="font-label text-label-lg">Past Archive</span>
              <span className="font-mono text-mono-sm text-light-on-surface-variant dark:text-dark-on-surface-variant tabular-nums">
                {data.pastArchive.length}
              </span>
            </button>
          </div>

          <span className="pb-gutter-xs font-mono text-mono-sm text-light-on-surface-variant dark:text-dark-on-surface-variant tabular-nums">
            Reference date: {data.todayIso}
          </span>
        </div>

        {visibleEvents.length === 0 ? (
          <div className="p-gutter-xl rounded-md border border-light-outline-variant dark:border-dark-outline-variant bg-light-surface-container-low dark:bg-dark-surface-container-low flex flex-col items-center justify-center gap-gutter-xs text-center">
            <Trophy
              className="w-5 h-5 text-light-on-surface-variant dark:text-dark-on-surface-variant"
              aria-hidden="true"
            />
            <p className="font-label text-label-lg text-light-on-surface dark:text-dark-on-surface">
              No {activeTab === "upcoming" ? "upcoming events" : "archived events"} yet
            </p>
            <p className="font-body text-body-sm text-light-on-surface-variant dark:text-dark-on-surface-variant">
              Use Quick Capture in the top bar to schedule a hackathon or meeting.
            </p>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-3 gap-gutter-md items-stretch">
            {visibleEvents.map((event) => (
              <EventCard key={event.id} event={event} />
            ))}
          </div>
        )}
      </section>
    </div>
  );
}
