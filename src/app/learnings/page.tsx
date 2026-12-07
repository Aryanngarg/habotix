import { listLearnings, listSkills } from "@/lib/db";

export const dynamic = "force-dynamic";

export default function LearningsPage() {
  const learnings = listLearnings();
  const skills = listSkills();
  const skillMap = new Map(skills.map((s) => [s.id, s.skill_name]));

  return (
    <div className="flex flex-col gap-6">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <span className="font-sans text-ui-11 uppercase tracking-[0.08em] text-text-md">
            SQLite · skills &amp; learnings
          </span>
          <h1 className="font-serif text-display-32 sm:text-display-44 text-text-hi">
            Skills &amp; <span className="italic text-accent">Learnings</span>
          </h1>
        </div>
        <span className="px-3.5 py-1.5 rounded-pill ember-glass font-sans text-ui-12 text-text-md tabular-nums">
          {learnings.length} learnings · {skills.length} skills
        </span>
      </div>

      <div className="rounded-panel ember-glass overflow-x-auto">
        {learnings.length === 0 ? (
          <div className="p-10 text-center">
            <p className="font-serif text-display-24 text-text-hi">
              No learnings captured yet
            </p>
            <p className="font-sans text-ui-13 text-text-md mt-1">
              Share a takeaway or skill note with your Personal Manager AI on Home.
            </p>
          </div>
        ) : (
          <table className="w-full border-collapse text-left">
            <thead className="border-b border-rim ember-glass">
              <tr className="h-12">
                <th className="px-5 font-sans text-ui-12 font-medium text-text-md">
                  Title
                </th>
                <th className="px-5 font-sans text-ui-12 font-medium text-text-md">
                  Category
                </th>
                <th className="px-5 font-sans text-ui-12 font-medium text-text-md">
                  Skill
                </th>
                <th className="px-5 font-sans text-ui-12 font-medium text-text-md">
                  Takeaway
                </th>
                <th className="px-5 font-sans text-ui-12 font-medium text-text-md">
                  Created
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-rim">
              {learnings.map((item) => (
                <tr
                  key={item.id}
                  className="h-12 hover:bg-glass-hover/60 transition-colors"
                >
                  <td className="px-5 py-3 font-sans text-ui-14 font-medium text-text-hi">
                    {item.title}
                  </td>
                  <td className="px-5 py-3 font-sans text-ui-12 text-accent">
                    {item.category || "—"}
                  </td>
                  <td className="px-5 py-3 font-sans text-ui-13 text-text-md">
                    {item.skill_id ? skillMap.get(item.skill_id) ?? "—" : "—"}
                  </td>
                  <td className="px-5 py-3 font-sans text-ui-12 text-text-md max-w-md">
                    {item.takeaway || "—"}
                  </td>
                  <td className="px-5 py-3 font-sans text-ui-12 text-text-md tabular-nums">
                    {item.created_at.slice(0, 10)}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>
    </div>
  );
}
