import {
  HeartPulse,
  LayoutDashboard,
  Repeat,
  Trophy,
  Users,
  Zap,
} from "lucide-react";
import type { RouteIconKey } from "@/lib/navigation";

interface NavIconProps {
  name: RouteIconKey;
  className?: string;
}

export function NavIcon({ name, className = "w-4 h-4 shrink-0" }: NavIconProps) {
  switch (name) {
    case "dashboard":
      return <LayoutDashboard className={className} aria-hidden="true" />;
    case "people":
      return <Users className={className} aria-hidden="true" />;
    case "events":
      return <Trophy className={className} aria-hidden="true" />;
    case "health":
      return <HeartPulse className={className} aria-hidden="true" />;
    case "habits":
      return <Repeat className={className} aria-hidden="true" />;
    case "learnings":
      return <Zap className={className} aria-hidden="true" />;
  }
}
