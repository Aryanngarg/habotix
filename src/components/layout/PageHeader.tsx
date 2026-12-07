import type { RouteIconKey } from "@/lib/navigation";
import { NavIcon } from "@/components/layout/NavIcon";

interface PageHeaderProps {
  icon: RouteIconKey;
  title: string;
  description: string;
  action?: React.ReactNode;
}

export function PageHeader({
  icon,
  title,
  description,
  action,
}: PageHeaderProps) {
  return (
    <section aria-labelledby="page-title" className="flex flex-col gap-gutter-sm">
      <div className="flex flex-wrap items-center justify-between gap-gutter-md">
        <div className="flex items-center gap-gutter-md">
          <div className="w-10 h-10 rounded-md bg-light-surface-container-low dark:bg-dark-surface-container-low border border-light-outline-variant dark:border-dark-outline-variant flex items-center justify-center shrink-0">
            <NavIcon
              name={icon}
              className="w-5 h-5 text-light-on-surface dark:text-dark-on-surface"
            />
          </div>
          <h1
            id="page-title"
            className="font-headline text-headline-lg text-light-on-surface dark:text-dark-on-surface text-balance"
          >
            {title}
          </h1>
        </div>
        {action ? <div className="shrink-0">{action}</div> : null}
      </div>
      <p className="font-body text-body-md text-light-on-surface-variant dark:text-dark-on-surface-variant max-w-prose text-pretty">
        {description}
      </p>
    </section>
  );
}
