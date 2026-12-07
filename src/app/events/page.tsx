import { EventsClient } from "@/components/EventsClient";
import { getEventsFiltered } from "@/lib/dashboard";

export const dynamic = "force-dynamic";

export default function EventsPage() {
  const data = getEventsFiltered();
  return <EventsClient data={data} />;
}
