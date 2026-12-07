import { listEvents, listPeople } from "@/lib/db";

export const dynamic = "force-dynamic";

function getInitials(name: string): string {
  return name
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0]?.toUpperCase() ?? "")
    .join("");
}

export default function PeoplePage() {
  const people = listPeople();
  const events = listEvents();

  const eventsByPerson = new Map<number, string[]>();
  for (const ev of events) {
    if (!ev.person_id) continue;
    const list = eventsByPerson.get(ev.person_id) ?? [];
    list.push(ev.title);
    eventsByPerson.set(ev.person_id, list);
  }

  return (
    <div className="flex flex-col gap-6">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="font-serif text-display-32 sm:text-display-44 text-text-hi">
            People &amp; <span className="italic text-accent">Network</span>
          </h1>
          <p className="font-sans text-ui-13 text-text-md">
            Personal CRM synced with local SQLite and linked events.
          </p>
        </div>
        <span className="px-3.5 py-1.5 rounded-pill ember-glass font-sans text-ui-12 text-text-md tabular-nums">
          {people.length} contacts
        </span>
      </div>

      <div className="rounded-panel ember-glass overflow-x-auto">
        <table className="w-full border-collapse text-left">
          <thead className="sticky top-0 ember-glass border-b border-rim">
            <tr className="h-12">
              <th className="px-5 font-sans text-ui-12 font-medium text-text-md">
                Name
              </th>
              <th className="px-5 font-sans text-ui-12 font-medium text-text-md">
                Context &amp; Company
              </th>
              <th className="px-5 font-sans text-ui-12 font-medium text-text-md">
                Last Met
              </th>
              <th className="px-5 font-sans text-ui-12 font-medium text-text-md">
                Linked Events
              </th>
              <th className="px-5 font-sans text-ui-12 font-medium text-text-md">
                Notes
              </th>
            </tr>
          </thead>
          <tbody className="divide-y divide-rim">
            {people.map((person) => {
              const linked = eventsByPerson.get(person.id) ?? [];
              return (
                <tr
                  key={person.id}
                  className="h-12 hover:bg-glass-hover/60 transition-colors"
                >
                  <td className="px-5 py-3">
                    <span className="flex items-center gap-3">
                      <span className="w-7 h-7 rounded-full bg-glass-hover border border-rim text-text-hi flex items-center justify-center font-sans text-[11px] font-medium shrink-0">
                        {getInitials(person.name)}
                      </span>
                      <span className="font-sans text-ui-14 font-medium text-text-hi">
                        {person.name}
                      </span>
                    </span>
                  </td>
                  <td className="px-5 py-3 font-sans text-ui-13 text-text-md">
                    {[person.context, person.company].filter(Boolean).join(" · ") || "—"}
                  </td>
                  <td className="px-5 py-3 font-sans text-ui-12 text-text-md tabular-nums">
                    {person.last_met ?? "—"}
                  </td>
                  <td className="px-5 py-3 font-sans text-ui-13 text-accent">
                    {linked.length > 0 ? linked.join(", ") : "—"}
                  </td>
                  <td className="px-5 py-3 font-sans text-ui-12 text-text-md max-w-xs truncate">
                    {person.notes ?? "—"}
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </div>
  );
}
