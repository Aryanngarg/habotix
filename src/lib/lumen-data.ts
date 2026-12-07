export type TaskStatus = "Planned" | "In progress" | "Completed" | "Overdue";
export type TaskPriority = "High" | "Med" | "Low";

export interface LumenUser {
  id: string;
  name: string;
  initials: string;
  role: string;
}

export type NoteBlockType =
  | "heading"
  | "text"
  | "todo"
  | "callout"
  | "code"
  | "table"
  | "embed"
  | "image"
  | "link";

export interface NoteBlock {
  id: string;
  type: NoteBlockType;
  content: string;
  checked?: boolean;
  meta?: string;
}

export interface TranscriptLine {
  id: string;
  speaker: string;
  initials: string;
  time: string;
  seconds: number;
  text: string;
}

export interface LumenNote {
  id: string;
  title: string;
  folder: string;
  tags: string[];
  date: string;
  time: string;
  wordCount: number;
  preview: string;
  coverVariant?: "gold" | "ink";
  pinned?: boolean;
  matchScore?: number;
  sharedTags?: string[];
  aiSummary: string;
  backlinks: string[];
  blocks: NoteBlock[];
  transcript: TranscriptLine[];
  timelineWeek: number;
}

export interface LumenTask {
  id: string;
  title: string;
  status: TaskStatus;
  priority: TaskPriority;
  dueDate: string;
  duration: string;
  noteLink?: string;
  location?: string;
  assignees: string[];
  selected?: boolean;
}

export const LUMEN_USERS: Record<string, LumenUser> = {
  me: { id: "me", name: "You", initials: "ME", role: "Owner" },
};

export const INITIAL_NOTES: LumenNote[] = [];

export const INITIAL_TASKS: LumenTask[] = [];

export const FOCUS_DATES = [
  { id: "2026-12-07", label: "Today", dayNum: "7", full: "Monday 7 Dec" },
  { id: "2026-12-08", label: "Tue", dayNum: "8", full: "Tuesday 8 Dec" },
  { id: "2026-12-09", label: "Wed", dayNum: "9", full: "Wednesday 9 Dec" },
  { id: "2026-12-10", label: "Thu", dayNum: "10", full: "Thursday 10 Dec" },
  { id: "2026-12-11", label: "Fri", dayNum: "11", full: "Friday 11 Dec" },
  { id: "2026-12-12", label: "Sat", dayNum: "12", full: "Saturday 12 Dec" },
  { id: "2026-12-13", label: "Sun", dayNum: "13", full: "Sunday 13 Dec" },
];

export const FOCUS_SLOTS = [
  { time: "08:00", available: true },
  { time: "09:00", available: true },
  { time: "10:30", available: true },
  { time: "12:00", available: true },
  { time: "14:00", available: true },
  { time: "16:30", available: true },
  { time: "18:30", available: true },
  { time: "20:00", available: true },
];

export const INSIGHTS_SCATTER_DATA: {
  hour: number;
  focus: number;
  tier: "yellow" | "grey" | "outline";
}[] = [];

export const INSIGHTS_HEATMAP_DAYS = [
  "Nov 28",
  "Nov 29",
  "Nov 30",
  "Dec 1",
  "Dec 2",
  "Dec 3",
  "Dec 4",
  "Dec 5",
  "Dec 6",
  "Dec 7",
];

export const INSIGHTS_HEATMAP_HOURS = [
  "08h",
  "09h",
  "10h",
  "11h",
  "13h",
  "14h",
  "15h",
  "18h",
  "19h",
];

export const INSIGHTS_HEATMAP_MATRIX: number[][] = Array.from(
  { length: 10 },
  () => Array(9).fill(0)
);

export const KNOWLEDGE_RADAR_DATA: Record<
  "Today" | "Last 10 days" | "Month",
  { axis: string; score: number }[]
> = {
  Today: [
    { axis: "Writing", score: 0 },
    { axis: "Research", score: 0 },
    { axis: "Planning", score: 0 },
    { axis: "Review", score: 0 },
    { axis: "Capture", score: 0 },
    { axis: "Linking", score: 0 },
  ],
  "Last 10 days": [
    { axis: "Writing", score: 0 },
    { axis: "Research", score: 0 },
    { axis: "Planning", score: 0 },
    { axis: "Review", score: 0 },
    { axis: "Capture", score: 0 },
    { axis: "Linking", score: 0 },
  ],
  Month: [
    { axis: "Writing", score: 0 },
    { axis: "Research", score: 0 },
    { axis: "Planning", score: 0 },
    { axis: "Review", score: 0 },
    { axis: "Capture", score: 0 },
    { axis: "Linking", score: 0 },
  ],
};

export interface GraphNode {
  id: string;
  label: string;
  folder: string;
  tags: string[];
  x: number;
  y: number;
  hub?: boolean;
  orphan?: boolean;
  week: number;
  excerpt: string;
}

export interface GraphEdge {
  source: string;
  target: string;
}

export const GRAPH_NODES: GraphNode[] = [];

export const GRAPH_EDGES: GraphEdge[] = [];
