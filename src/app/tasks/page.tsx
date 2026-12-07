"use client";

import { useMemo, useState } from "react";
import {
  ArrowUpDown,
  Calendar,
  Check,
  Columns,
  Kanban,
  List,
  MapPin,
  Plus,
  Search,
  Table2,
} from "lucide-react";
import { useLumen } from "@/components/lumen/LumenContext";
import {
  AvatarStack,
  FilterChip,
  PriorityFlag,
  SegmentedControl,
  StatusPill,
} from "@/components/lumen/LumenPrimitives";
import type { TaskPriority, TaskStatus } from "@/lib/lumen-data";

type TasksView = "kanban" | "list" | "table";
type SortField = "title" | "status" | "priority" | "dueDate";

const COLUMNS: TaskStatus[] = ["Planned", "In progress", "Completed", "Overdue"];

export default function TasksPage() {
  const {
    tasks,
    addTask,
    moveTaskStatus,
    toggleTaskSelected,
    updateTaskTitle,
    showToast,
  } = useLumen();

  const [view, setView] = useState<TasksView>("kanban");
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState<TaskStatus | "All">("All");
  const [highOnly, setHighOnly] = useState(false);
  const [draggedTaskId, setDraggedTaskId] = useState<string | null>(null);
  const [dragOverCol, setDragOverCol] = useState<TaskStatus | null>(null);

  const [sortField, setSortField] = useState<SortField>("dueDate");
  const [sortAsc, setSortAsc] = useState(true);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [colMenuOpen, setColMenuOpen] = useState(false);
  const [visibleCols, setVisibleCols] = useState({
    status: true,
    priority: true,
    dueDate: true,
    duration: true,
    assignees: true,
  });

  const [newOpen, setNewOpen] = useState(false);
  const [newTitle, setNewTitle] = useState("");
  const [newPriority, setNewPriority] = useState<TaskPriority>("High");

  const filteredTasks = useMemo(() => {
    const q = search.trim().toLowerCase();
    return tasks
      .filter((t) => (statusFilter === "All" ? true : t.status === statusFilter))
      .filter((t) => (highOnly ? t.priority === "High" : true))
      .filter((t) =>
        q
          ? t.title.toLowerCase().includes(q) ||
            (t.noteLink ?? "").toLowerCase().includes(q)
          : true
      );
  }, [tasks, statusFilter, highOnly, search]);

  const sortedTasks = useMemo(() => {
    const copy = [...filteredTasks];
    copy.sort((a, b) => {
      const av = String(a[sortField]);
      const bv = String(b[sortField]);
      return sortAsc ? av.localeCompare(bv) : bv.localeCompare(av);
    });
    return copy;
  }, [filteredTasks, sortField, sortAsc]);

  const handleSort = (field: SortField) => {
    if (sortField === field) {
      setSortAsc((p) => !p);
    } else {
      setSortField(field);
      setSortAsc(true);
    }
  };

  const handleCreateTask = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newTitle.trim()) return;
    addTask({
      title: newTitle.trim(),
      status: "Planned",
      priority: newPriority,
      dueDate: "Dec 12, 2026",
      duration: "30m",
      noteLink: "Cherry Blossom",
      location: "Workspace",
      assignees: ["noa"],
    });
    setNewTitle("");
    setNewOpen(false);
  };

  return (
    <div className="flex flex-col gap-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="font-serif text-display-32 sm:text-display-44 text-text-hi">
            Tasks &amp; <span className="italic text-accent">Execution</span>
          </h1>
          <p className="font-sans text-ui-13 text-text-md">
            One dataset across Kanban, List, and Table views.
          </p>
        </div>

        <button
          type="button"
          onClick={() => setNewOpen((p) => !p)}
          className="inline-flex items-center gap-2 px-5 py-2.5 rounded-pill bg-accent text-accent-ink font-sans text-ui-13 font-semibold shadow-amber hover:opacity-95 transition-opacity"
        >
          <Plus className="w-4 h-4" strokeWidth={2} aria-hidden="true" />
          <span>New task</span>
        </button>
      </div>

      {newOpen && (
        <form
          onSubmit={handleCreateTask}
          className="p-4 rounded-panel ember-glass flex flex-wrap items-center gap-3"
        >
          <input
            type="text"
            value={newTitle}
            onChange={(e) => setNewTitle(e.target.value)}
            placeholder="Task title..."
            className="flex-1 min-w-[200px] h-12 px-4 rounded-inner bg-canvas/60 border border-rim font-sans text-ui-14 text-text-hi placeholder:text-text-md focus:outline-none focus:ring-2 focus:ring-accent/60"
          />
          <select
            value={newPriority}
            onChange={(e) => setNewPriority(e.target.value as TaskPriority)}
            aria-label="Priority"
            className="h-12 px-4 rounded-inner bg-canvas/60 border border-rim font-sans text-ui-13 text-text-hi focus:outline-none"
          >
            <option value="High" className="bg-canvas">High priority</option>
            <option value="Med" className="bg-canvas">Med priority</option>
            <option value="Low" className="bg-canvas">Low priority</option>
          </select>
          <button
            type="submit"
            className="h-12 px-5 rounded-pill bg-accent text-accent-ink font-sans text-ui-13 font-semibold shadow-amber"
          >
            Create
          </button>
        </form>
      )}

      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap items-center gap-2.5 flex-1 min-w-[260px]">
          <div className="relative flex-1 max-w-xs">
            <Search
              className="w-4 h-4 text-text-md absolute left-4 top-1/2 -translate-y-1/2 pointer-events-none"
              strokeWidth={1.6}
              aria-hidden="true"
            />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search tasks..."
              aria-label="Search tasks"
              className="w-full h-12 pl-10 pr-4 rounded-pill ember-glass font-sans text-ui-13 text-text-hi placeholder:text-text-md focus:outline-none focus:ring-2 focus:ring-accent/60"
            />
          </div>

          <FilterChip
            label="All"
            active={statusFilter === "All" && !highOnly}
            onClick={() => {
              setStatusFilter("All");
              setHighOnly(false);
            }}
          />
          <FilterChip
            label="High priority"
            active={highOnly}
            onClick={() => setHighOnly((p) => !p)}
          />
          {COLUMNS.map((col) => (
            <FilterChip
              key={col}
              label={col}
              active={statusFilter === col}
              onClick={() =>
                setStatusFilter((prev) => (prev === col ? "All" : col))
              }
            />
          ))}
        </div>

        <SegmentedControl
          ariaLabel="Task view switcher"
          value={view}
          onChange={setView}
          options={[
            { id: "kanban", label: "Kanban", icon: <Kanban className="w-4 h-4" strokeWidth={1.6} /> },
            { id: "list", label: "List", icon: <List className="w-4 h-4" strokeWidth={1.6} /> },
            { id: "table", label: "Table", icon: <Table2 className="w-4 h-4" strokeWidth={1.6} /> },
          ]}
        />
      </div>

      {view === "kanban" && (
        <div className="flex md:grid md:grid-cols-2 xl:grid-cols-4 gap-4 overflow-x-auto snap-x snap-mandatory pb-2">
          {COLUMNS.map((colStatus) => {
            const colTasks = filteredTasks.filter((t) => t.status === colStatus);
            const isOver = dragOverCol === colStatus;
            return (
              <div
                key={colStatus}
                onDragOver={(e) => {
                  e.preventDefault();
                  setDragOverCol(colStatus);
                }}
                onDragLeave={() => setDragOverCol(null)}
                onDrop={(e) => {
                  e.preventDefault();
                  setDragOverCol(null);
                  if (draggedTaskId) {
                    moveTaskStatus(draggedTaskId, colStatus);
                    setDraggedTaskId(null);
                  }
                }}
                className={`min-w-[290px] md:min-w-0 snap-start rounded-panel ember-glass p-4 flex flex-col gap-3 transition-colors ${
                  isOver ? "border-rim-active bg-glass-hover" : ""
                }`}
              >
                <div className="flex items-center justify-between px-1 pb-1">
                  <StatusPill status={colStatus} />
                  <span className="px-2 py-0.5 rounded-pill bg-canvas/60 border border-rim font-sans text-ui-12 text-text-md tabular-nums">
                    {colTasks.length}
                  </span>
                </div>

                <div className="flex flex-col gap-3">
                  {colTasks.map((task) => {
                    const isDragging = draggedTaskId === task.id;
                    return (
                      <article
                        key={task.id}
                        draggable
                        onDragStart={() => setDraggedTaskId(task.id)}
                        onDragEnd={() => {
                          setDraggedTaskId(null);
                          setDragOverCol(null);
                        }}
                        className={`rounded-inner ember-glass-interactive p-4 flex flex-col gap-3 cursor-grab active:cursor-grabbing ${
                          isDragging ? "rotate-2 shadow-glass-drag opacity-80" : ""
                        }`}
                      >
                        <h3 className="font-sans text-ui-14 font-medium text-text-hi line-clamp-2">
                          {task.title}
                        </h3>

                        <div className="flex items-center gap-3 font-sans text-ui-12 text-text-md tabular-nums">
                          <span className="inline-flex items-center gap-1">
                            <Calendar className="w-3.5 h-3.5" strokeWidth={1.6} aria-hidden="true" />
                            {task.dueDate}
                          </span>
                          <span>· {task.duration}</span>
                        </div>

                        {task.noteLink || task.location ? (
                          <div className="inline-flex items-center gap-1.5 font-sans text-ui-12 text-text-md truncate">
                            <MapPin className="w-3.5 h-3.5 shrink-0" strokeWidth={1.6} aria-hidden="true" />
                            <span className="truncate">
                              {task.noteLink ? `[[${task.noteLink}]]` : task.location}
                            </span>
                          </div>
                        ) : null}

                        <div className="pt-2 border-t border-rim flex items-center justify-between gap-2">
                          <PriorityFlag priority={task.priority} />
                          <AvatarStack userIds={task.assignees} />
                        </div>
                      </article>
                    );
                  })}
                </div>
              </div>
            );
          })}
        </div>
      )}

      {view === "list" && (
        <div className="rounded-panel ember-glass overflow-hidden divide-y divide-rim">
          {sortedTasks.map((task) => {
            const done = task.status === "Completed";
            return (
              <div
                key={task.id}
                className="px-5 py-3.5 flex flex-wrap items-center justify-between gap-4 hover:bg-glass-hover/60 transition-colors"
              >
                <div className="flex items-center gap-3 min-w-0 flex-1">
                  <button
                    type="button"
                    onClick={() =>
                      moveTaskStatus(task.id, done ? "In progress" : "Completed")
                    }
                    aria-label={`Toggle ${task.title}`}
                    className={`w-5 h-5 rounded border flex items-center justify-center shrink-0 ${
                      done
                        ? "bg-accent border-accent text-accent-ink"
                        : "border-rim-active"
                    }`}
                  >
                    {done ? <Check className="w-3 h-3" strokeWidth={2.2} /> : null}
                  </button>
                  <span
                    className={`font-sans text-ui-14 truncate ${
                      done ? "line-through text-text-md" : "text-text-hi"
                    }`}
                  >
                    {task.title}
                  </span>
                </div>

                <div className="flex items-center gap-4 shrink-0">
                  <StatusPill status={task.status} />
                  <PriorityFlag priority={task.priority} />
                  <span className="font-sans text-ui-12 text-text-md tabular-nums">
                    {task.dueDate}
                  </span>
                  <AvatarStack userIds={task.assignees} />
                </div>
              </div>
            );
          })}
        </div>
      )}

      {view === "table" && (
        <div className="flex flex-col gap-3">
          <div className="flex justify-end relative">
            <button
              type="button"
              onClick={() => setColMenuOpen((p) => !p)}
              className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-pill ember-glass font-sans text-ui-12 text-text-md hover:text-text-hi"
            >
              <Columns className="w-3.5 h-3.5" strokeWidth={1.6} aria-hidden="true" />
              <span>Columns</span>
            </button>

            {colMenuOpen && (
              <div className="absolute right-0 top-10 w-48 rounded-inner ember-glass p-2 z-30 flex flex-col gap-1">
                {(Object.keys(visibleCols) as (keyof typeof visibleCols)[]).map(
                  (key) => (
                    <label
                      key={key}
                      className="flex items-center justify-between px-2.5 py-1.5 rounded hover:bg-glass-hover cursor-pointer font-sans text-ui-12 text-text-hi capitalize"
                    >
                      <span>{key}</span>
                      <input
                        type="checkbox"
                        checked={visibleCols[key]}
                        onChange={() =>
                          setVisibleCols((prev) => ({
                            ...prev,
                            [key]: !prev[key],
                          }))
                        }
                        className="accent-[#EF4444]"
                      />
                    </label>
                  )
                )}
              </div>
            )}
          </div>

          <div className="rounded-panel ember-glass overflow-x-auto">
            <table className="w-full border-collapse text-left">
              <thead className="sticky top-0 ember-glass border-b border-rim">
                <tr className="h-12">
                  <th className="w-10 px-4" />
                  <th className="px-4 font-sans text-ui-12 font-medium text-text-md">
                    <button
                      type="button"
                      onClick={() => handleSort("title")}
                      className="inline-flex items-center gap-1 hover:text-text-hi"
                    >
                      <span>Task</span>
                      <ArrowUpDown className="w-3 h-3" />
                    </button>
                  </th>
                  {visibleCols.status && (
                    <th className="px-4 font-sans text-ui-12 font-medium text-text-md">
                      <button
                        type="button"
                        onClick={() => handleSort("status")}
                        className="inline-flex items-center gap-1 hover:text-text-hi"
                      >
                        <span>Status</span>
                        <ArrowUpDown className="w-3 h-3" />
                      </button>
                    </th>
                  )}
                  {visibleCols.priority && (
                    <th className="px-4 font-sans text-ui-12 font-medium text-text-md">
                      <button
                        type="button"
                        onClick={() => handleSort("priority")}
                        className="inline-flex items-center gap-1 hover:text-text-hi"
                      >
                        <span>Priority</span>
                        <ArrowUpDown className="w-3 h-3" />
                      </button>
                    </th>
                  )}
                  {visibleCols.dueDate && (
                    <th className="px-4 font-sans text-ui-12 font-medium text-text-md">
                      <button
                        type="button"
                        onClick={() => handleSort("dueDate")}
                        className="inline-flex items-center gap-1 hover:text-text-hi"
                      >
                        <span>Date</span>
                        <ArrowUpDown className="w-3 h-3" />
                      </button>
                    </th>
                  )}
                  {visibleCols.duration && (
                    <th className="px-4 font-sans text-ui-12 font-medium text-text-md">
                      Duration
                    </th>
                  )}
                  {visibleCols.assignees && (
                    <th className="px-4 font-sans text-ui-12 font-medium text-text-md">
                      Team
                    </th>
                  )}
                </tr>
              </thead>
              <tbody className="divide-y divide-rim">
                {sortedTasks.map((task) => (
                  <tr
                    key={task.id}
                    className="h-12 hover:bg-glass-hover/60 transition-colors"
                  >
                    <td className="px-4">
                      <button
                        type="button"
                        onClick={() => toggleTaskSelected(task.id)}
                        aria-label={`Select ${task.title}`}
                        className={`w-4 h-4 rounded border flex items-center justify-center ${
                          task.selected
                            ? "bg-accent border-accent text-accent-ink"
                            : "border-rim-active"
                        }`}
                      >
                        {task.selected ? (
                          <Check className="w-3 h-3" strokeWidth={2.2} />
                        ) : null}
                      </button>
                    </td>
                    <td className="px-4 font-sans text-ui-14 text-text-hi">
                      {editingId === task.id ? (
                        <input
                          type="text"
                          autoFocus
                          defaultValue={task.title}
                          onBlur={(e) => {
                            updateTaskTitle(task.id, e.target.value);
                            setEditingId(null);
                            showToast("Task updated");
                          }}
                          onKeyDown={(e) => {
                            if (e.key === "Enter") {
                              updateTaskTitle(task.id, e.currentTarget.value);
                              setEditingId(null);
                              showToast("Task updated");
                            }
                          }}
                          className="w-full bg-canvas px-2 py-1 rounded border border-accent text-text-hi focus:outline-none"
                        />
                      ) : (
                        <button
                          type="button"
                          onClick={() => setEditingId(task.id)}
                          className="text-left hover:text-accent transition-colors"
                          title="Click to inline edit"
                        >
                          {task.title}
                        </button>
                      )}
                    </td>
                    {visibleCols.status && (
                      <td className="px-4">
                        <StatusPill status={task.status} />
                      </td>
                    )}
                    {visibleCols.priority && (
                      <td className="px-4">
                        <PriorityFlag priority={task.priority} />
                      </td>
                    )}
                    {visibleCols.dueDate && (
                      <td className="px-4 font-sans text-ui-12 text-text-md tabular-nums">
                        {task.dueDate}
                      </td>
                    )}
                    {visibleCols.duration && (
                      <td className="px-4 font-sans text-ui-12 text-text-md tabular-nums">
                        {task.duration}
                      </td>
                    )}
                    {visibleCols.assignees && (
                      <td className="px-4">
                        <AvatarStack userIds={task.assignees} />
                      </td>
                    )}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );
}
