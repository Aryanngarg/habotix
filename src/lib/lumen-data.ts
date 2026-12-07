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
  timelineWeek: number; // 1..12 for Graph time-lapse slider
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
  assignees: string[]; // user IDs
  selected?: boolean;
}

export const LUMEN_USERS: Record<string, LumenUser> = {
  noa: { id: "noa", name: "Noa Rivera", initials: "NR", role: "Product Lead" },
  maya: { id: "maya", name: "Maya Chen", initials: "MC", role: "AI Infra" },
  elena: { id: "elena", name: "Elena Rostova", initials: "ER", role: "Staff ML" },
  marcus: { id: "marcus", name: "Marcus Vance", initials: "MV", role: "Advisor" },
  priya: { id: "priya", name: "Priya Sharma", initials: "PS", role: "Design Systems" },
  soren: { id: "soren", name: "Soren Lind", initials: "SL", role: "Research" },
};

export const INITIAL_NOTES: LumenNote[] = [
  {
    id: "cherry-blossom",
    title: "Cherry Blossom",
    folder: "Design",
    tags: ["#Design", "#Think"],
    date: "Dec 7, 2026",
    time: "14:20",
    wordCount: 412,
    preview:
      "Designing quiet interfaces with frosted ink surfaces, tactile radius hierarchy, and one deliberate butter-yellow signal.",
    coverVariant: "gold",
    pinned: true,
    matchScore: 96,
    sharedTags: ["#design", "#research"],
    aiSummary:
      "Distills the core visual grammar for Habotix: smoked-glass panels, copper rims, and glowing amber signal discipline.",
    backlinks: ["Reading Notes", "Dilemma The Intersection"],
    timelineWeek: 3,
    blocks: [
      {
        id: "cb-1",
        type: "heading",
        content: "Quiet control rooms, editorial pace",
      },
      {
        id: "cb-2",
        type: "text",
        content:
          "Most workspaces shout for attention with six status hues. By encoding state through shape and fill density instead, [[Reading Notes]] showed reading retention climbs when color noise disappears.",
      },
      {
        id: "cb-3",
        type: "callout",
        content:
          "Rule of thumb: Reserve butter yellow exclusively for the primary action, active selection, and top-level insight signals.",
      },
      {
        id: "cb-4",
        type: "todo",
        content: "Audit glass card contrast ratios in cream light theme",
        checked: true,
      },
      {
        id: "cb-5",
        type: "todo",
        content: "Finalize slash-menu keyboard navigation with [[Priya Sharma]]",
        checked: false,
      },
      {
        id: "cb-6",
        type: "code",
        content:
          "--ink-950: #0B0F0D;\n--accent: #F2D75B;\n--line: rgba(255, 255, 255, 0.08);",
      },
    ],
    transcript: [
      {
        id: "t-1",
        speaker: "Speaker 1",
        initials: "NR",
        time: "00:12",
        seconds: 12,
        text: "Let's replace every multi-color status badge with outline, half-dot, and solid yellow pills.",
      },
      {
        id: "t-2",
        speaker: "Speaker 2",
        initials: "PS",
        time: "00:48",
        seconds: 48,
        text: "Agreed. And on dark ink-850 glass cards, a 1px top highlight makes the surface feel machined.",
      },
      {
        id: "t-3",
        speaker: "Speaker 1",
        initials: "NR",
        time: "01:26",
        seconds: 86,
        text: "Next up: hook the voice dial into automatic task extraction for Friday's sprint.",
      },
    ],
  },
  {
    id: "reading-notes",
    title: "Reading Notes",
    folder: "Research",
    tags: ["#Research", "#Think"],
    date: "Dec 6, 2026",
    time: "21:05",
    wordCount: 538,
    preview:
      "Notes on spatial memory in personal knowledge graphs: why visual covers outperform nested folders for recall.",
    pinned: true,
    matchScore: 96,
    sharedTags: ["#design", "#research"],
    aiSummary:
      "Synthesizes three papers on spatial recall. Recommends cards-as-canvas layouts paired with automatic backlink suggestions.",
    backlinks: ["Cherry Blossom", "Spatial Knowledge Graphs"],
    timelineWeek: 5,
    blocks: [
      {
        id: "rn-1",
        type: "heading",
        content: "Spatial recall vs. hierarchical trees",
      },
      {
        id: "rn-2",
        type: "text",
        content:
          "Humans remember documents by texture, corner geometry, and neighboring cards. Linking this directly to [[Cherry Blossom]] explains why masonry grids reduce search latency.",
      },
      {
        id: "rn-3",
        type: "todo",
        content: "Synthesize interview notes from Tuesday's user cohort",
        checked: false,
      },
    ],
    transcript: [
      {
        id: "rn-t1",
        speaker: "Speaker 1",
        initials: "NR",
        time: "00:08",
        seconds: 8,
        text: "Key takeaway from the 2026 spatial cognition review: cover art acts as a landmark.",
      },
    ],
  },
  {
    id: "dilemma-intersection",
    title: "Dilemma The Intersection",
    folder: "Strategy",
    tags: ["#Think", "#Design"],
    date: "Dec 5, 2026",
    time: "18:40",
    wordCount: 690,
    preview:
      "Balancing deep calm reflection with high-velocity AI synthesis—where does proactive assistance become interruption?",
    coverVariant: "ink",
    pinned: true,
    matchScore: 91,
    sharedTags: ["#think", "#design"],
    aiSummary:
      "Explores the tension between ambient AI capture and distraction-free writing. Proposes keeping Ask AI as an explicit pill bar.",
    backlinks: ["Cherry Blossom", "Voice-First Workflows"],
    timelineWeek: 7,
    blocks: [
      {
        id: "di-1",
        type: "heading",
        content: "Ambient capture, intentional retrieval",
      },
      {
        id: "di-2",
        type: "text",
        content:
          "An assistant should never interrupt a thought mid-sentence. Keeping Ask AI pinned under the greeting and using [[Cherry Blossom]] link chips preserves agency.",
      },
    ],
    transcript: [],
  },
  {
    id: "voice-first-workflows",
    title: "Voice-First Workflows",
    folder: "Product",
    tags: ["#Research", "#Product"],
    date: "Dec 4, 2026",
    time: "09:15",
    wordCount: 315,
    preview:
      "Recording 3-minute walks into structured transcripts, speaker turns, and actionable task queues without manual sorting.",
    matchScore: 88,
    sharedTags: ["#research"],
    aiSummary:
      "Outlines the 4-stage voice pipeline: capture dial -> diarized transcript -> summary card -> one-click task extraction.",
    backlinks: ["Dilemma The Intersection"],
    timelineWeek: 8,
    blocks: [
      {
        id: "vf-1",
        type: "text",
        content:
          "Voice notes fail when they stay raw audio files. Automatic summarization turns walks into [[Reading Notes]] and concrete tasks.",
      },
    ],
    transcript: [],
  },
  {
    id: "spatial-knowledge-graphs",
    title: "Spatial Knowledge Graphs",
    folder: "Research",
    tags: ["#Research", "#Systems"],
    date: "Dec 2, 2026",
    time: "16:30",
    wordCount: 445,
    preview:
      "Hub nodes, edge pruning, and chronological time-lapse sliders for seeing how concepts cluster over quarters.",
    matchScore: 84,
    sharedTags: ["#research"],
    aiSummary:
      "Defines clustering heuristics for highlighting high-degree hub notes in yellow while keeping peripheral edges subtle.",
    backlinks: ["Reading Notes"],
    timelineWeek: 10,
    blocks: [
      {
        id: "sk-1",
        type: "text",
        content:
          "Visualizing how [[Reading Notes]] and [[Cherry Blossom]] converge over 12 weeks reveals emerging themes early.",
      },
    ],
    transcript: [],
  },
  {
    id: "winter-sprint-brief",
    title: "AI Winter Sprint Brief",
    folder: "Projects",
    tags: ["#Design", "#Systems"],
    date: "Nov 29, 2026",
    time: "11:00",
    wordCount: 280,
    preview:
      "Scope, latency budget, and evaluation rubric for the Dec 12 multi-agent hackathon demo with Maya.",
    matchScore: 79,
    sharedTags: ["#design"],
    aiSummary:
      "Sets sub-300ms local SQLite retrieval targets and assigns pitch rehearsal blocks ahead of Dec 12.",
    backlinks: ["Cherry Blossom"],
    timelineWeek: 11,
    blocks: [
      {
        id: "ws-1",
        type: "text",
        content:
          "Coordinate evaluation benchmarks with Maya before Friday's dry run.",
      },
    ],
    transcript: [],
  },
];

export const INITIAL_TASKS: LumenTask[] = [
  {
    id: "task-1",
    title: "Weekly review & knowledge graph pruning",
    status: "In progress",
    priority: "High",
    dueDate: "Dec 7, 2026",
    duration: "45m",
    noteLink: "Spatial Knowledge Graphs",
    location: "Studio Desk",
    assignees: ["noa", "soren"],
  },
  {
    id: "task-2",
    title: "Draft launch post for Habotix glass workspace",
    status: "Planned",
    priority: "High",
    dueDate: "Dec 9, 2026",
    duration: "50m",
    noteLink: "Cherry Blossom",
    location: "Deep Focus",
    assignees: ["noa", "priya", "maya"],
  },
  {
    id: "task-3",
    title: "Synthesize interview notes from cohort #4",
    status: "In progress",
    priority: "Med",
    dueDate: "Dec 8, 2026",
    duration: "30m",
    noteLink: "Reading Notes",
    location: "Library",
    assignees: ["noa", "elena", "marcus", "priya", "soren"],
  },
  {
    id: "task-4",
    title: "Calibrate voice-to-task extraction prompt",
    status: "Completed",
    priority: "High",
    dueDate: "Dec 6, 2026",
    duration: "25m",
    noteLink: "Voice-First Workflows",
    location: "Remote",
    assignees: ["maya", "noa"],
  },
  {
    id: "task-5",
    title: "Send seed narrative deck to Marcus Vance",
    status: "Overdue",
    priority: "High",
    dueDate: "Dec 5, 2026",
    duration: "20m",
    noteLink: "Dilemma The Intersection",
    location: "Email",
    assignees: ["noa", "marcus"],
  },
  {
    id: "task-6",
    title: "Review RAG latency traces with Maya Chen",
    status: "Planned",
    priority: "Med",
    dueDate: "Dec 11, 2026",
    duration: "50m",
    noteLink: "AI Winter Sprint Brief",
    location: "Lab 3B",
    assignees: ["maya", "elena"],
  },
  {
    id: "task-7",
    title: "Archive November reading highlights",
    status: "Completed",
    priority: "Low",
    dueDate: "Dec 3, 2026",
    duration: "15m",
    noteLink: "Reading Notes",
    location: "Home",
    assignees: ["noa"],
  },
];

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
  { time: "09:00", available: false },
  { time: "10:30", available: true },
  { time: "12:00", available: false },
  { time: "14:00", available: true },
  { time: "16:30", available: true },
  { time: "18:30", available: true },
  { time: "20:00", available: false },
];

export const INSIGHTS_SCATTER_DATA = [
  { hour: 8, focus: 72, tier: "yellow" },
  { hour: 9, focus: 88, tier: "yellow" },
  { hour: 10, focus: 94, tier: "yellow" },
  { hour: 11, focus: 86, tier: "yellow" },
  { hour: 12, focus: 54, tier: "grey" },
  { hour: 13, focus: 48, tier: "outline" },
  { hour: 14, focus: 79, tier: "yellow" },
  { hour: 15, focus: 84, tier: "yellow" },
  { hour: 16, focus: 68, tier: "grey" },
  { hour: 17, focus: 61, tier: "outline" },
  { hour: 18, focus: 91, tier: "yellow" },
  { hour: 19, focus: 76, tier: "grey" },
  { hour: 20, focus: 52, tier: "outline" },
];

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

// 10 days x 9 hours (values 0..100)
export const INSIGHTS_HEATMAP_MATRIX: number[][] = [
  [40, 75, 92, 85, 30, 62, 70, 55, 25],
  [20, 45, 65, 58, 15, 48, 52, 80, 40],
  [65, 88, 95, 90, 45, 78, 82, 60, 35],
  [55, 80, 84, 72, 20, 65, 76, 88, 50],
  [70, 92, 98, 91, 35, 82, 86, 75, 42],
  [30, 60, 78, 66, 25, 55, 60, 90, 65],
  [75, 90, 94, 88, 40, 84, 80, 70, 30],
  [50, 72, 86, 79, 28, 68, 74, 92, 58],
  [35, 68, 82, 74, 22, 58, 66, 84, 48],
  [80, 94, 96, 89, 46, 86, 91, 95, 62],
];

export const KNOWLEDGE_RADAR_DATA: Record<
  "Today" | "Last 10 days" | "Month",
  { axis: string; score: number }[]
> = {
  Today: [
    { axis: "Writing", score: 82 },
    { axis: "Research", score: 88 },
    { axis: "Planning", score: 62 },
    { axis: "Review", score: 58 },
    { axis: "Capture", score: 94 },
    { axis: "Linking", score: 78 },
  ],
  "Last 10 days": [
    { axis: "Writing", score: 86 },
    { axis: "Research", score: 91 },
    { axis: "Planning", score: 64 },
    { axis: "Review", score: 54 },
    { axis: "Capture", score: 92 },
    { axis: "Linking", score: 84 },
  ],
  Month: [
    { axis: "Writing", score: 89 },
    { axis: "Research", score: 93 },
    { axis: "Planning", score: 68 },
    { axis: "Review", score: 61 },
    { axis: "Capture", score: 96 },
    { axis: "Linking", score: 87 },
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

export const GRAPH_NODES: GraphNode[] = [
  {
    id: "cherry-blossom",
    label: "Cherry Blossom",
    folder: "Design",
    tags: ["#Design", "#Think"],
    x: 340,
    y: 210,
    hub: true,
    week: 2,
    excerpt: "Frosted ink surfaces, hairline highlights, and 10% yellow signal discipline.",
  },
  {
    id: "reading-notes",
    label: "Reading Notes",
    folder: "Research",
    tags: ["#Research", "#Think"],
    x: 520,
    y: 165,
    hub: true,
    week: 4,
    excerpt: "Spatial memory over nested trees: cover art acts as a landmark.",
  },
  {
    id: "dilemma-intersection",
    label: "Dilemma The Intersection",
    folder: "Strategy",
    tags: ["#Think", "#Design"],
    x: 430,
    y: 335,
    hub: true,
    week: 6,
    excerpt: "Ambient capture paired with explicit Ask AI retrieval preserves flow.",
  },
  {
    id: "voice-first-workflows",
    label: "Voice-First Workflows",
    folder: "Product",
    tags: ["#Research", "#Product"],
    x: 210,
    y: 315,
    week: 7,
    excerpt: "Dial capture -> diarized transcript -> extracted task queue.",
  },
  {
    id: "spatial-knowledge-graphs",
    label: "Spatial Knowledge Graphs",
    folder: "Research",
    tags: ["#Research", "#Systems"],
    x: 650,
    y: 270,
    week: 9,
    excerpt: "Chronological time-lapse clustering and hub weighting.",
  },
  {
    id: "winter-sprint-brief",
    label: "AI Winter Sprint Brief",
    folder: "Projects",
    tags: ["#Design", "#Systems"],
    x: 195,
    y: 155,
    week: 10,
    excerpt: "Dec 12 multi-agent demo spec and latency budget.",
  },
  {
    id: "obsidian-critique",
    label: "Canvas vs. File Tree",
    folder: "Design",
    tags: ["#Design"],
    x: 565,
    y: 385,
    week: 11,
    excerpt: "Why an icon rail keeps the workspace calm.",
  },
  {
    id: "orphan-draft",
    label: "Unlinked Field Memo",
    folder: "Inbox",
    tags: ["#Think"],
    x: 685,
    y: 115,
    orphan: true,
    week: 12,
    excerpt: "Early sketch captured on morning walk; awaiting links.",
  },
];

export const GRAPH_EDGES: GraphEdge[] = [
  { source: "cherry-blossom", target: "reading-notes" },
  { source: "cherry-blossom", target: "dilemma-intersection" },
  { source: "cherry-blossom", target: "winter-sprint-brief" },
  { source: "reading-notes", target: "spatial-knowledge-graphs" },
  { source: "reading-notes", target: "dilemma-intersection" },
  { source: "dilemma-intersection", target: "voice-first-workflows" },
  { source: "dilemma-intersection", target: "obsidian-critique" },
  { source: "voice-first-workflows", target: "cherry-blossom" },
  { source: "spatial-knowledge-graphs", target: "obsidian-critique" },
];
