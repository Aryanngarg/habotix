interface KpiCardProps {
  label: string;
  value: string;
  meta?: string;
  metaTone?: "default" | "success" | "warning" | "accent";
  icon?: React.ReactNode;
  children?: React.ReactNode;
}

const META_TONE_CLASSES: Record<NonNullable<KpiCardProps["metaTone"]>, string> = {
  default: "text-light-on-surface-variant dark:text-dark-on-surface-variant",
  success: "text-success",
  warning: "text-warning",
  accent: "text-light-secondary dark:text-dark-secondary",
};

export function KpiCard({
  label,
  value,
  meta,
  metaTone = "default",
  icon,
  children,
}: KpiCardProps) {
  return (
    <div className="h-full p-gutter-md rounded-md border border-light-outline-variant dark:border-dark-outline-variant bg-light-surface-container-low dark:bg-dark-surface-container-low flex flex-col justify-between gap-gutter-xs">
      <div className="flex items-center justify-between gap-gutter-xs">
        <span className="font-label text-label-sm text-light-on-surface-variant dark:text-dark-on-surface-variant">
          {label}
        </span>
        {icon ? (
          <span className="text-light-on-surface-variant dark:text-dark-on-surface-variant">
            {icon}
          </span>
        ) : null}
      </div>
      <div className="flex items-baseline justify-between gap-gutter-sm">
        <span className="font-headline text-headline-md text-light-on-surface dark:text-dark-on-surface tabular-nums">
          {value}
        </span>
        {meta ? (
          <span
            className={`font-label text-label-sm tabular-nums ${META_TONE_CLASSES[metaTone]}`}
          >
            {meta}
          </span>
        ) : null}
      </div>
      {children}
    </div>
  );
}
