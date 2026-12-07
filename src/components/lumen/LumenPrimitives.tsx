import { AlertCircle, Check, Flag, Sparkles } from "lucide-react";
import { LUMEN_USERS, type TaskPriority, type TaskStatus } from "@/lib/lumen-data";

export function StatusPill({ status }: { status: TaskStatus }) {
  if (status === "Planned") {
    return (
      <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-pill border border-dashed border-rim-active text-text-md font-sans text-ui-12 font-medium whitespace-nowrap">
        <span className="w-2 h-2 rounded-full border border-text-md" aria-hidden="true" />
        {status}
      </span>
    );
  }

  if (status === "In progress") {
    return (
      <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-pill bg-accent-soft border border-accent-30 text-accent font-sans text-ui-12 font-medium whitespace-nowrap">
        <span
          className="w-2.5 h-2.5 rounded-full border border-accent overflow-hidden relative shrink-0"
          aria-hidden="true"
        >
          <span className="absolute inset-y-0 left-0 w-1/2 bg-accent" />
        </span>
        {status}
      </span>
    );
  }

  if (status === "Completed") {
    return (
      <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-pill bg-accent text-accent-ink font-sans text-ui-12 font-semibold whitespace-nowrap shadow-amber">
        <Check className="w-3 h-3" strokeWidth={2.2} aria-hidden="true" />
        {status}
      </span>
    );
  }

  // Overdue: rose-tint pill, rose outline, "!" icon
  return (
    <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-pill bg-rose-soft border border-rose/50 text-rose font-sans text-ui-12 font-medium whitespace-nowrap">
      <AlertCircle className="w-3 h-3" strokeWidth={1.6} aria-hidden="true" />
      {status}
    </span>
  );
}

export function PriorityFlag({ priority }: { priority: TaskPriority }) {
  const filledBars = priority === "High" ? 3 : priority === "Med" ? 2 : 1;

  return (
    <span
      className="inline-flex items-center gap-1.5 font-sans text-ui-12 text-text-md tabular-nums"
      title={`Priority: ${priority}`}
    >
      <Flag
        className={`w-3.5 h-3.5 ${
          priority === "High" ? "text-accent" : "text-text-md"
        }`}
        strokeWidth={1.6}
        aria-hidden="true"
      />
      <span className="inline-flex items-end gap-0.5 h-3" aria-hidden="true">
        {[1, 2, 3].map((bar) => (
          <span
            key={bar}
            className={`w-[3px] rounded-full ${
              bar <= filledBars ? "bg-accent" : "bg-rim-active"
            }`}
            style={{ height: `${bar * 3 + 2}px` }}
          />
        ))}
      </span>
      <span>{priority}</span>
    </span>
  );
}

export function getTagColors(tag: string): { bg: string; text: string } {
  const normalized = tag.toLowerCase();
  if (normalized.includes("design")) {
    return { bg: "var(--tag-sage-bg)", text: "var(--tag-sage)" };
  }
  if (normalized.includes("think")) {
    return { bg: "var(--tag-lavender-bg)", text: "var(--tag-lavender)" };
  }
  if (normalized.includes("research")) {
    return { bg: "var(--tag-gold-bg)", text: "var(--tag-gold)" };
  }
  return { bg: "var(--tag-coral-bg)", text: "var(--tag-coral)" };
}

export function TagChip({ tag }: { tag: string }) {
  const colors = getTagColors(tag);
  return (
    <span
      className="inline-flex items-center px-2.5 py-0.5 rounded-pill font-sans text-[11px] font-medium leading-tight"
      style={{ backgroundColor: colors.bg, color: colors.text }}
    >
      {tag}
    </span>
  );
}

export function FilterChip({
  label,
  active,
  onClick,
}: {
  label: string;
  active: boolean;
  onClick: () => void;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      aria-pressed={active}
      className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-pill font-sans text-ui-12 font-medium border transition-all duration-lumen ease-lumen ${
        active
          ? "bg-glass-hover border-rim-active text-text-hi"
          : "ember-glass text-text-md hover:text-text-hi hover:border-rim-active"
      }`}
    >
      {active ? (
        <Check className="w-3 h-3 text-accent" strokeWidth={2} aria-hidden="true" />
      ) : null}
      <span>{label}</span>
    </button>
  );
}

export function AvatarStack({ userIds }: { userIds: string[] }) {
  const visible = userIds.slice(0, 3);
  const overflow = Math.max(0, userIds.length - 3);

  return (
    <div className="flex items-center">
      {visible.map((id, idx) => {
        const user = LUMEN_USERS[id];
        const initials = user?.initials ?? id.slice(0, 2).toUpperCase();
        return (
          <span
            key={id}
            title={user?.name ?? id}
            className={`w-7 h-7 rounded-full border border-rim-active bg-glass-hover text-text-hi flex items-center justify-center font-sans text-[11px] font-medium ${
              idx > 0 ? "-ml-2" : ""
            }`}
          >
            {initials}
          </span>
        );
      })}
      {overflow > 0 ? (
        <span
          className="-ml-2 w-7 h-7 rounded-full border border-rose/40 bg-rose-soft text-rose flex items-center justify-center font-sans text-[11px] font-semibold tabular-nums"
          title={`${overflow} more collaborators`}
        >
          +{overflow}
        </span>
      ) : null}
    </div>
  );
}

export function MatchBadge({
  score = 96,
  sharedText = "shares: #design, #research",
  compact = false,
}: {
  score?: number;
  sharedText?: string;
  compact?: boolean;
}) {
  return (
    <div className="inline-flex items-center gap-2.5 px-3 py-1.5 rounded-pill bg-rose-soft border border-rose/30">
      <svg
        width="24"
        height="14"
        viewBox="0 0 24 14"
        fill="none"
        aria-hidden="true"
        className="shrink-0"
      >
        <circle
          cx="8"
          cy="7"
          r="5.5"
          stroke="#A1A1AA"
          strokeWidth="1.2"
          fill="rgba(161,161,170,0.16)"
        />
        <circle
          cx="16"
          cy="7"
          r="5.5"
          stroke="#E4E4E7"
          strokeWidth="1.2"
          fill="rgba(228,228,231,0.18)"
        />
      </svg>
      <span className="inline-flex items-center gap-1 font-sans text-ui-12 font-semibold text-rose tabular-nums">
        <Sparkles className="w-3 h-3" strokeWidth={1.6} aria-hidden="true" />
        {score}% match
      </span>
      {!compact ? (
        <span className="font-sans text-ui-12 text-text-md border-l border-rim pl-2">
          {sharedText}
        </span>
      ) : null}
    </div>
  );
}

export function SegmentedControl<T extends string>({
  options,
  value,
  onChange,
  ariaLabel,
}: {
  options: { id: T; label: string; icon?: React.ReactNode }[];
  value: T;
  onChange: (next: T) => void;
  ariaLabel: string;
}) {
  return (
    <div
      role="tablist"
      aria-label={ariaLabel}
      className="inline-flex items-center p-1 rounded-pill ember-glass gap-1"
    >
      {options.map((opt) => {
        const active = opt.id === value;
        return (
          <button
            key={opt.id}
            role="tab"
            type="button"
            aria-selected={active}
            onClick={() => onChange(opt.id)}
            className={`inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-pill font-sans text-ui-13 font-medium transition-all duration-lumen ease-lumen border ${
              active
                ? "bg-glass-hover border-rim-active text-text-hi font-semibold"
                : "border-transparent text-text-md hover:text-text-hi"
            }`}
          >
            {opt.icon}
            <span>{opt.label}</span>
          </button>
        );
      })}
    </div>
  );
}
