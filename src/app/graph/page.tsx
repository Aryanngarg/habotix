"use client";

import { useMemo, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { ArrowUpRight } from "lucide-react";
import { useLumen } from "@/components/lumen/LumenContext";
import { FilterChip, TagChip } from "@/components/lumen/LumenPrimitives";
import { GRAPH_EDGES, GRAPH_NODES, type GraphNode } from "@/lib/lumen-data";

function getNodeColor(node: GraphNode): string {
  if (node.hub) return "#FAFAFA";
  const tag = node.tags[0]?.toLowerCase() ?? "";
  if (tag.includes("design")) return "#E4E4E7";
  if (tag.includes("think")) return "#D4D4D8";
  if (tag.includes("research")) return "#A1A1AA";
  return "#71717A";
}

export default function GraphPage() {
  const router = useRouter();
  const { setActiveNoteId } = useLumen();

  const [nodes, setNodes] = useState<GraphNode[]>(GRAPH_NODES);
  const [tagFilter, setTagFilter] = useState<string>("All");
  const [hideOrphans, setHideOrphans] = useState(false);
  const [maxWeek, setMaxWeek] = useState(12);
  const [hoveredNodeId, setHoveredNodeId] = useState<string>(
    GRAPH_NODES[0]?.id ?? ""
  );
  const [draggingId, setDraggingId] = useState<string | null>(null);
  const svgRef = useRef<SVGSVGElement>(null);

  const visibleNodes = useMemo(() => {
    return nodes
      .filter((n) => n.week <= maxWeek)
      .filter((n) => (hideOrphans ? !n.orphan : true))
      .filter((n) => (tagFilter === "All" ? true : n.tags.includes(tagFilter)));
  }, [nodes, maxWeek, hideOrphans, tagFilter]);

  const visibleIds = useMemo(
    () => new Set(visibleNodes.map((n) => n.id)),
    [visibleNodes]
  );

  const visibleEdges = useMemo(
    () =>
      GRAPH_EDGES.filter(
        (e) => visibleIds.has(e.source) && visibleIds.has(e.target)
      ),
    [visibleIds]
  );

  const nodeMap = useMemo(
    () => new Map(nodes.map((n) => [n.id, n])),
    [nodes]
  );

  const hoveredNode = nodeMap.get(hoveredNodeId) ?? nodes[0] ?? null;

  if (!hoveredNode) {
    return (
      <div className="min-h-[60vh] flex items-center justify-center">
        <div className="rounded-panel ember-glass p-8 max-w-md text-center flex flex-col items-center gap-3">
          <h1 className="font-serif text-display-32 text-text-hi">
            Knowledge <span className="italic text-accent">Graph</span>
          </h1>
          <p className="font-sans text-ui-13 text-text-md">
            Your graph is empty. Add notes and links via Home AI to grow your
            connected Second Brain.
          </p>
        </div>
      </div>
    );
  }

  const handlePointerMove = (e: React.PointerEvent<SVGSVGElement>) => {
    if (!draggingId || !svgRef.current) return;
    const rect = svgRef.current.getBoundingClientRect();
    const x = Math.max(40, Math.min(780, ((e.clientX - rect.left) / rect.width) * 820));
    const y = Math.max(40, Math.min(420, ((e.clientY - rect.top) / rect.height) * 460));
    setNodes((prev) =>
      prev.map((n) => (n.id === draggingId ? { ...n, x, y } : n))
    );
  };

  return (
    <div className="flex flex-col gap-5">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="font-serif text-display-32 sm:text-display-44 text-text-hi">
            Knowledge <span className="italic text-accent">Graph</span>
          </h1>
          <p className="font-sans text-ui-13 text-text-md">
            34 notes · 61 links — drag nodes to inspect connections.
          </p>
        </div>

        <label className="flex items-center gap-3 px-4 py-2 rounded-pill ember-glass">
          <span className="font-sans text-ui-12 text-text-md whitespace-nowrap">
            Time-lapse: Week {maxWeek}
          </span>
          <input
            type="range"
            min={2}
            max={12}
            value={maxWeek}
            onChange={(e) => setMaxWeek(Number(e.target.value))}
            className="w-28 accent-[#E4E4E7] cursor-pointer"
          />
        </label>
      </div>

      <div className="flex flex-wrap items-center gap-2">
        {["All", "#Design", "#Think", "#Research"].map((tag) => (
          <FilterChip
            key={tag}
            label={tag}
            active={tagFilter === tag}
            onClick={() => setTagFilter(tag)}
          />
        ))}
        <FilterChip
          label="Hide Orphans"
          active={hideOrphans}
          onClick={() => setHideOrphans((p) => !p)}
        />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-stretch">
        <div className="lg:col-span-8 rounded-panel ember-glass p-4 relative overflow-hidden min-h-[420px]">
          <svg
            ref={svgRef}
            viewBox="0 0 820 460"
            className="w-full h-full min-h-[380px] select-none"
            onPointerMove={handlePointerMove}
            onPointerUp={() => setDraggingId(null)}
            onPointerLeave={() => setDraggingId(null)}
            role="img"
            aria-label="Interactive knowledge graph"
          >
            {visibleEdges.map((edge) => {
              const s = nodeMap.get(edge.source);
              const t = nodeMap.get(edge.target);
              if (!s || !t) return null;
              const highlighted =
                hoveredNode?.id === s.id || hoveredNode?.id === t.id;
              return (
                <line
                  key={`${edge.source}-${edge.target}`}
                  x1={s.x}
                  y1={s.y}
                  x2={t.x}
                  y2={t.y}
                  stroke={
                    highlighted
                      ? "rgba(228, 228, 231, 0.55)"
                      : "rgba(161, 161, 170, 0.16)"
                  }
                  strokeWidth={highlighted ? 1.5 : 1}
                />
              );
            })}

            {visibleNodes.map((node) => {
              const selected = hoveredNode?.id === node.id;
              const fill = getNodeColor(node);
              return (
                <g
                  key={node.id}
                  onPointerDown={() => {
                    setDraggingId(node.id);
                    setHoveredNodeId(node.id);
                  }}
                  onMouseEnter={() => setHoveredNodeId(node.id)}
                  className="cursor-grab active:cursor-grabbing"
                >
                  {node.hub ? (
                    <circle
                      cx={node.x}
                      cy={node.y}
                      r={selected ? 24 : 19}
                      fill="rgba(228, 228, 231, 0.14)"
                    />
                  ) : null}
                  <circle
                    cx={node.x}
                    cy={node.y}
                    r={node.hub ? 11 : 7}
                    fill={fill}
                    stroke={selected ? "#FAF4F0" : "none"}
                    strokeWidth={selected ? 2 : 0}
                  />
                  <text
                    x={node.x}
                    y={node.y + (node.hub ? 25 : 19)}
                    textAnchor="middle"
                    fill={selected || node.hub ? "#FAF4F0" : "#B89F9A"}
                    fontSize={node.hub ? "12" : "11"}
                  >
                    {node.label}
                  </text>
                </g>
              );
            })}
          </svg>
        </div>

        <aside className="lg:col-span-4 rounded-panel ember-glass p-6 flex flex-col justify-between gap-5">
          <div className="flex flex-col gap-3">
            <div className="flex items-center justify-between">
              <span className="font-sans text-ui-12 text-text-md">
                {hoveredNode.folder} · Week {hoveredNode.week}
              </span>
              {hoveredNode.hub ? (
                <span className="px-2.5 py-0.5 rounded-pill bg-accent-soft border border-accent-30 font-sans text-ui-12 text-accent">
                  Hub node
                </span>
              ) : null}
            </div>

            <h2 className="font-serif text-display-32 text-text-hi">
              {hoveredNode.label}
            </h2>

            <div className="flex flex-wrap gap-1.5">
              {hoveredNode.tags.map((tag) => (
                <TagChip key={tag} tag={tag} />
              ))}
            </div>

            <p className="font-sans text-ui-14 text-text-md leading-relaxed pt-1">
              {hoveredNode.excerpt}
            </p>
          </div>

          <button
            type="button"
            onClick={() => {
              setActiveNoteId(hoveredNode.id);
              router.push("/notes");
            }}
            className="w-full h-11 rounded-pill bg-accent text-accent-ink font-sans text-ui-13 font-semibold shadow-amber inline-flex items-center justify-center gap-2 hover:opacity-95 transition-opacity"
          >
            <span>Open in Editor</span>
            <ArrowUpRight className="w-4 h-4" strokeWidth={1.6} aria-hidden="true" />
          </button>
        </aside>
      </div>
    </div>
  );
}
