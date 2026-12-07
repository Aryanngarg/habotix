export type RouteIconKey =
  | "dashboard"
  | "people"
  | "events"
  | "health"
  | "habits"
  | "learnings";

export interface NavRouteItem {
  href: string;
  label: string;
  shortLabel: string;
  description: string;
  icon: RouteIconKey;
  badge?: string;
}

export const WORKSPACE_ROUTES: NavRouteItem[] = [
  {
    href: "/",
    label: "Dashboard",
    shortLabel: "Dashboard",
    description:
      "Unified relational workspace linking your personal CRM, upcoming hackathons, nutrition logs, daily habit streaks, and active learning tracks.",
    icon: "dashboard",
  },
  {
    href: "/people",
    label: "People & CRM",
    shortLabel: "People & CRM",
    description:
      "Personal network directory with relationship context, interaction cadence, linked events, and pending follow-up action items.",
    icon: "people",
    badge: "48",
  },
  {
    href: "/events",
    label: "Hackathons & Meetings",
    shortLabel: "Hackathons & Meetings",
    description:
      "Upcoming sprints, technical syncs, and coffee chats linked directly to collaborators and distilled project takeaways.",
    icon: "events",
    badge: "6",
  },
  {
    href: "/health",
    label: "Health & Nutrition",
    shortLabel: "Health & Nutrition",
    description:
      "Daily caloric intake, protein targets, hydration tracking, supplement adherence, and 14-day nutrition trends.",
    icon: "health",
  },
  {
    href: "/habits",
    label: "Daily Habits",
    shortLabel: "Daily Habits",
    description:
      "7-day execution matrix, streak tracking, and weekly consistency metrics across deep work and recovery routines.",
    icon: "habits",
    badge: "5/6",
  },
  {
    href: "/learnings",
    label: "Skills & Learnings",
    shortLabel: "Skills & Learnings",
    description:
      "Structured skill mastery tracks, study notes, and reference captures distilled from projects and reading.",
    icon: "learnings",
    badge: "14",
  },
];

export function getRouteMeta(pathname: string): NavRouteItem {
  const exact = WORKSPACE_ROUTES.find((route) => route.href === pathname);
  if (exact) return exact;

  const prefixMatch = WORKSPACE_ROUTES.find(
    (route) => route.href !== "/" && pathname.startsWith(route.href)
  );
  return prefixMatch ?? WORKSPACE_ROUTES[0];
}
