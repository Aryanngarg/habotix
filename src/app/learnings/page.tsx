import { BookOpen, Plus, Zap } from "lucide-react";
import { PageHeader } from "@/components/layout/PageHeader";
import { KpiCard } from "@/components/layout/KpiCard";

const LEARNING_TRACKS = [
  {
    skill: "Distributed Consensus & Raft",
    category: "Systems",
    mastery: 82,
    hours: "9.5h",
    status: "Reviewing",
    linked: "Distributed Systems Sync",
  },
  {
    skill: "Rust Async & Tokio Runtime",
    category: "Languages",
    mastery: 68,
    hours: "7.0h",
    status: "Active",
    linked: "Morning Deep Work Block",
  },
  {
    skill: "Multi-Agent RAG Evaluation",
    category: "AI Engineering",
    mastery: 74,
    hours: "5.5h",
    status: "Active",
    linked: "AI Agents Winter Sprint",
  },
  {
    skill: "SQLite FTS5 & Local Indexing",
    category: "Databases",
    mastery: 90,
    hours: "4.0h",
    status: "Applied",
    linked: "Life OS Core",
  },
];

export default function LearningsPage() {
  return (
    <div className="flex flex-col gap-gutter-xl">
      <PageHeader
        icon="learnings"
        title="Skills & Learnings"
        description="Structured skill trees, study hours, mastery tracking, and technical notes linked to projects and conversations."
        action={
          <button
            type="button"
            className="inline-flex items-center gap-gutter-xs px-gutter-sm py-1.5 rounded border border-light-outline-variant dark:border-dark-outline-variant bg-light-surface-container-lowest dark:bg-dark-surface-container-lowest text-light-on-surface dark:text-dark-on-surface hover:bg-light-surface-container-low dark:hover:bg-dark-surface-container-low font-label text-label-lg transition-colors duration-state-change ease-state-change"
          >
            <Plus className="w-3.5 h-3.5" aria-hidden="true" />
            <span>New Learning</span>
          </button>
        }
      />

      <section
        aria-label="Skills summary metrics"
        className="grid grid-cols-1 sm:grid-cols-3 gap-gutter-md items-stretch"
      >
        <KpiCard
          label="Tracked Skills"
          value="14"
          meta="4 active"
          icon={<Zap className="w-3.5 h-3.5" aria-hidden="true" />}
        />
        <KpiCard
          label="Study Hours (14d)"
          value="26.0h"
          meta="+3.5h vs prev"
          metaTone="success"
          icon={<BookOpen className="w-3.5 h-3.5" aria-hidden="true" />}
        />
        <KpiCard
          label="Avg Mastery"
          value="78%"
          meta="4 tracks"
          metaTone="accent"
          icon={<Zap className="w-3.5 h-3.5" aria-hidden="true" />}
        />
      </section>

      <section aria-labelledby="skills-table-heading" className="flex flex-col gap-gutter-sm">
        <div className="flex items-center justify-between gap-gutter-md">
          <div className="flex items-center gap-gutter-sm">
            <Zap
              className="w-4 h-4 text-light-on-surface-variant dark:text-dark-on-surface-variant"
              aria-hidden="true"
            />
            <h2
              id="skills-table-heading"
              className="font-title text-title-md text-light-on-surface dark:text-dark-on-surface"
            >
              Active Learning Tracks
            </h2>
          </div>
          <span className="font-mono text-mono-sm text-light-on-surface-variant dark:text-dark-on-surface-variant tabular-nums">
            {LEARNING_TRACKS.length} shown
          </span>
        </div>

        <div className="w-full overflow-x-auto rounded-md border border-light-outline-variant dark:border-dark-outline-variant bg-light-surface-container-lowest dark:bg-dark-surface-container-lowest">
          <table className="w-full border-collapse text-left">
            <thead>
              <tr className="border-b border-light-outline-variant dark:border-dark-outline-variant bg-light-surface-container-low dark:bg-dark-surface-container-low">
                <th className="px-gutter-sm py-gutter-sm font-label text-label-sm text-light-on-surface-variant dark:text-dark-on-surface-variant border-r border-light-outline-variant dark:border-dark-outline-variant">
                  Skill / Topic
                </th>
                <th className="px-gutter-sm py-gutter-sm font-label text-label-sm text-light-on-surface-variant dark:text-dark-on-surface-variant border-r border-light-outline-variant dark:border-dark-outline-variant">
                  Category
                </th>
                <th className="min-w-[160px] px-gutter-sm py-gutter-sm font-label text-label-sm text-light-on-surface-variant dark:text-dark-on-surface-variant border-r border-light-outline-variant dark:border-dark-outline-variant">
                  Mastery
                </th>
                <th className="px-gutter-sm py-gutter-sm font-label text-label-sm text-light-on-surface-variant dark:text-dark-on-surface-variant border-r border-light-outline-variant dark:border-dark-outline-variant">
                  Hours
                </th>
                <th className="px-gutter-sm py-gutter-sm font-label text-label-sm text-light-on-surface-variant dark:text-dark-on-surface-variant">
                  Linked Domain
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-light-outline-variant dark:divide-dark-outline-variant">
              {LEARNING_TRACKS.map((track) => (
                <tr
                  key={track.skill}
                  className="hover:bg-light-surface-container-low dark:hover:bg-dark-surface-container-low transition-colors duration-state-change ease-state-change"
                >
                  <td className="px-gutter-sm py-gutter-sm border-r border-light-outline-variant dark:border-dark-outline-variant font-label text-label-lg text-light-on-surface dark:text-dark-on-surface">
                    {track.skill}
                  </td>
                  <td className="px-gutter-sm py-gutter-sm border-r border-light-outline-variant dark:border-dark-outline-variant">
                    <span className="inline-flex items-center px-gutter-xs py-0.5 rounded-sm bg-light-surface-container dark:bg-dark-surface-container text-light-on-surface dark:text-dark-on-surface border border-light-outline-variant dark:border-dark-outline-variant font-label text-label-sm">
                      {track.category}
                    </span>
                  </td>
                  <td className="px-gutter-sm py-gutter-sm border-r border-light-outline-variant dark:border-dark-outline-variant">
                    <div className="flex items-center gap-gutter-sm">
                      <div className="flex-1 h-1.5 rounded-full bg-light-surface-container dark:bg-dark-surface-container overflow-hidden">
                        <div
                          className="h-full bg-light-secondary dark:bg-dark-secondary"
                          style={{ width: `${track.mastery}%` }}
                        />
                      </div>
                      <span className="font-mono text-mono-sm text-light-on-surface dark:text-dark-on-surface tabular-nums">
                        {track.mastery}%
                      </span>
                    </div>
                  </td>
                  <td className="px-gutter-sm py-gutter-sm border-r border-light-outline-variant dark:border-dark-outline-variant font-mono text-mono-sm text-light-on-surface dark:text-dark-on-surface tabular-nums">
                    {track.hours}
                  </td>
                  <td className="px-gutter-sm py-gutter-sm font-body text-body-sm text-light-on-surface-variant dark:text-dark-on-surface-variant">
                    {track.linked}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>
    </div>
  );
}
