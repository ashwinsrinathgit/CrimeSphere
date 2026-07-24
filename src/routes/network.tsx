import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { AppShell, PageHeader, GlassCard } from "@/components/AppShell";
import { motion } from "framer-motion";
import { useEffect, useMemo, useState } from "react";
import { Link2, Maximize2, ZoomIn, ZoomOut, Search, Users, X } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
} from "@/components/ui/dialog";
import { ScrollArea } from "@/components/ui/scroll-area";
import { useCrimeSphereQuery } from "@/lib/crimesphere-api";
import { cn } from "@/lib/utils";

export const Route = createFileRoute("/network")({
  head: () => ({ meta: [{ title: "Criminal Network Analysis" }] }),
  component: () => (
    <AppShell>
      <NetworkPage />
    </AppShell>
  ),
});

type Node = {
  id: string;
  label: string;
  type: "offender" | "victim" | "vehicle" | "phone" | "bank" | "location" | "org";
  x: number;
  y: number;
  r: number;
  community: number;
};
type Edge = { a: string; b: string; weight: number };
type GraphPayload = {
  nodes: Node[];
  edges: Edge[];
  communities: Array<{ name: string; size: number }>;
};

const NODES: Node[] = [
  { id: "n1", label: "Ravi Kumar (OFF-1042)", type: "offender", x: 50, y: 45, r: 22, community: 0 },
  { id: "n2", label: "Imran M. (OFF-2087)", type: "offender", x: 70, y: 30, r: 16, community: 0 },
  {
    id: "n3",
    label: "Manjunath G. (OFF-5523)",
    type: "offender",
    x: 30,
    y: 30,
    r: 18,
    community: 1,
  },
  { id: "n4", label: "KA-05-MJ-2391", type: "vehicle", x: 60, y: 60, r: 12, community: 0 },
  { id: "n5", label: "+91 98456-12047", type: "phone", x: 78, y: 50, r: 10, community: 0 },
  { id: "n6", label: "Indiranagar PS", type: "location", x: 45, y: 70, r: 11, community: 0 },
  { id: "n7", label: "HDFC ****4421", type: "bank", x: 22, y: 55, r: 11, community: 1 },
  { id: "n8", label: "Coastal Syndicate", type: "org", x: 14, y: 18, r: 16, community: 1 },
  { id: "n9", label: "Victim: K. Murthy", type: "victim", x: 65, y: 78, r: 9, community: 0 },
  { id: "n10", label: "+91 90080-22193", type: "phone", x: 38, y: 18, r: 9, community: 1 },
  { id: "n11", label: "Sira Group", type: "org", x: 22, y: 75, r: 14, community: 1 },
  { id: "n12", label: "KA-19-AB-7714", type: "vehicle", x: 85, y: 22, r: 10, community: 0 },
];

const EDGES: Edge[] = [
  { a: "n1", b: "n2", weight: 0.9 },
  { a: "n1", b: "n4", weight: 0.8 },
  { a: "n1", b: "n5", weight: 0.7 },
  { a: "n1", b: "n6", weight: 0.6 },
  { a: "n1", b: "n9", weight: 0.5 },
  { a: "n2", b: "n12", weight: 0.6 },
  { a: "n3", b: "n7", weight: 0.7 },
  { a: "n3", b: "n8", weight: 0.9 },
  { a: "n3", b: "n10", weight: 0.5 },
  { a: "n3", b: "n11", weight: 0.6 },
  { a: "n1", b: "n3", weight: 0.4 },
  { a: "n4", b: "n6", weight: 0.5 },
];

const TYPE_COLOR: Record<Node["type"], string> = {
  offender: "#ef4444",
  victim: "#f59e0b",
  vehicle: "#22d3ee",
  phone: "#a78bfa",
  bank: "#10b981",
  location: "#5aa9ff",
  org: "#fb7185",
};

function NetworkPage() {
  const [zoom, setZoom] = useState(1);
  const [selectedId, setSelectedId] = useState(NODES[0].id);
  const [isFullscreen, setIsFullscreen] = useState(false);
  const [communityMode, setCommunityMode] = useState(false);
  const [query, setQuery] = useState("");
  const [manualNodes, setManualNodes] = useState<Node[]>([]);
  const [manualEdges, setManualEdges] = useState<Edge[]>([]);
  const [linkCounter, setLinkCounter] = useState(1);
  const [isLinkDialogOpen, setIsLinkDialogOpen] = useState(false);
  const [linkTargetId, setLinkTargetId] = useState<string | null>(null);
  const [newLinkType, setNewLinkType] = useState<
    "phone" | "bank" | "vehicle" | "location" | "offender" | "victim" | "org"
  >("phone");
  const [customEntityName, setCustomEntityName] = useState("");
  const [useCustomEntity, setUseCustomEntity] = useState(false);
  const navigate = useNavigate();
  const [filters, setFilters] = useState<Record<string, boolean>>({
    offender: true,
    victim: true,
    vehicle: true,
    phone: true,
    bank: true,
    location: true,
    org: true,
  });
  const { data } = useCrimeSphereQuery<GraphPayload>(["network-graph"], "/network/graph", {
    nodes: NODES,
    edges: EDGES,
    communities: [
      { name: "Indiranagar Crew", size: 7 },
      { name: "Coastal Syndicate", size: 5 },
    ],
  });
  const graph = useMemo(
    () =>
      layoutGraph({
        ...data,
        nodes: [...data.nodes, ...manualNodes],
        edges: [...data.edges, ...manualEdges],
        communities: [
          ...data.communities,
          ...(manualNodes.length
            ? [{ name: "Officer-added leads", size: manualNodes.length }]
            : []),
        ],
      }),
    [data, manualEdges, manualNodes],
  );

  const visible = useMemo(
    () =>
      graph.nodes.filter(
        (n) => filters[n.type] && n.label.toLowerCase().includes(query.toLowerCase()),
      ),
    [filters, graph.nodes, query],
  );
  const visIds = new Set(visible.map((n) => n.id));
  const selected =
    visible.find((node) => node.id === selectedId) ??
    graph.nodes.find((node) => node.id === selectedId) ??
    null;

  useEffect(() => {
    if (!selected && graph.nodes.length) {
      setSelectedId(graph.nodes[0].id);
    }
  }, [graph.nodes, selected]);

  const addInvestigationLink = () => {
    setIsLinkDialogOpen(true);
  };

  const confirmAddLink = () => {
    if (!linkTargetId) return;
    const anchor = graph.nodes.find((n) => n.id === linkTargetId);
    if (!anchor) return;

    // Use custom name or generate default based on type
    let entityLabel: string;
    if (useCustomEntity && customEntityName.trim()) {
      entityLabel = customEntityName.trim();
    } else {
      const labels: Record<string, string> = {
        phone: `New SIM lead +91-98${460 + linkCounter}-22${190 + linkCounter}`,
        bank: `Mule account ****${4400 + linkCounter}`,
        vehicle: `KA-05-INT-${2300 + linkCounter}`,
        location: `New Location: Area-${linkCounter}`,
        offender: `Suspect #${1000 + linkCounter}`,
        victim: `Victim: Person-${linkCounter}`,
        org: `Organization-${linkCounter}`,
      };
      entityLabel = labels[newLinkType] || `Lead-${linkCounter}`;
    }

    const id = `manual-${linkCounter}`;
    const nextNode: Node = {
      id,
      label: entityLabel,
      type: newLinkType as Node["type"],
      x: Math.max(8, Math.min(92, anchor.x + 12 - (linkCounter % 3) * 8)),
      y: Math.max(8, Math.min(92, anchor.y + 10 + (linkCounter % 2) * 6)),
      r:
        newLinkType === "vehicle" || newLinkType === "offender"
          ? 11
          : newLinkType === "org"
            ? 13
            : 10,
      community: anchor.community,
    };
    setManualNodes((nodes) => [...nodes, nextNode]);
    setManualEdges((edges) => [...edges, { a: anchor.id, b: id, weight: 0.82 }]);
    setSelectedId(id);
    setLinkCounter((value) => value + 1);
    setIsLinkDialogOpen(false);
    setLinkTargetId(null);
    setCustomEntityName("");
    setUseCustomEntity(false);
    setNewLinkType("phone");
  };

  return (
    <>
      <PageHeader
        title="Criminal Network Analysis"
        subtitle="Interactive intelligence graph — offenders, victims, vehicles, devices, accounts and organizations."
        actions={
          <>
            <Button
              variant="outline"
              size="sm"
              onClick={addInvestigationLink}
              className="bg-white/5 border-white/10"
            >
              <Link2 className="w-3.5 h-3.5 mr-1.5" /> Add intelligence link
            </Button>
            <Button
              variant="outline"
              size="sm"
              onClick={() => setIsFullscreen((value) => !value)}
              className="bg-white/5 border-white/10"
            >
              <Maximize2 className="w-3.5 h-3.5 mr-1.5" />{" "}
              {isFullscreen ? "Exit full screen" : "Full screen"}
            </Button>
            <Button
              size="sm"
              onClick={() => setCommunityMode((value) => !value)}
              className="bg-primary text-primary-foreground hover:bg-primary/90"
            >
              <Users className="w-3.5 h-3.5 mr-1.5" />{" "}
              {communityMode ? "Hide communities" : "Detect communities"}
            </Button>
          </>
        }
      />

      <div
        className={cn(
          "grid lg:grid-cols-[260px_1fr_320px] gap-4",
          isFullscreen && "fixed inset-0 z-50 bg-background p-4 lg:grid-cols-[280px_1fr_340px]",
        )}
      >
        <GlassCard className="space-y-4 h-fit">
          <div>
            <div className="text-xs uppercase tracking-wider text-muted-foreground mb-2">
              Search
            </div>
            <div className="relative">
              <Search className="absolute left-2.5 top-1/2 -translate-y-1/2 w-3.5 h-3.5 text-muted-foreground" />
              <Input
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Search node…"
                className="pl-8 bg-white/5 border-white/10 h-9"
              />
            </div>
          </div>
          <div>
            <div className="text-xs uppercase tracking-wider text-muted-foreground mb-2">
              Entity types
            </div>
            <div className="space-y-1.5">
              {(Object.keys(filters) as Array<keyof typeof filters>).map((k) => (
                <label key={k} className="flex items-center gap-2 text-xs cursor-pointer">
                  <input
                    type="checkbox"
                    checked={filters[k]}
                    onChange={(e) => setFilters({ ...filters, [k]: e.target.checked })}
                    className="accent-primary"
                  />
                  <span
                    className="w-2.5 h-2.5 rounded-sm"
                    style={{ background: TYPE_COLOR[k as Node["type"]] }}
                  />
                  <span className="capitalize">{k}</span>
                </label>
              ))}
            </div>
          </div>
          <div>
            <div className="text-xs uppercase tracking-wider text-muted-foreground mb-2">
              Communities
            </div>
            <div className="space-y-1.5 text-xs">
              {graph.communities.map((community) => (
                <div
                  key={community.name}
                  className="flex items-center justify-between p-2 rounded-md bg-white/5"
                >
                  <span>{community.name}</span>
                  <Badge variant="outline" className="text-[10px]">
                    {community.size} nodes
                  </Badge>
                </div>
              ))}
            </div>
          </div>
        </GlassCard>

        <GlassCard className="relative h-[560px] overflow-hidden p-0">
          <div className="absolute top-3 right-3 z-10 flex gap-1">
            <button
              onClick={() => setZoom((z) => Math.max(0.5, z - 0.1))}
              className="w-8 h-8 grid place-items-center rounded-md bg-white/5 border border-white/10 hover:bg-white/10"
            >
              <ZoomOut className="w-3.5 h-3.5" />
            </button>
            <button
              onClick={() => setZoom((z) => Math.min(2, z + 0.1))}
              className="w-8 h-8 grid place-items-center rounded-md bg-white/5 border border-white/10 hover:bg-white/10"
            >
              <ZoomIn className="w-3.5 h-3.5" />
            </button>
          </div>
          <div className="absolute inset-0 grid-bg opacity-30" />
          <svg
            viewBox="0 0 100 100"
            className="absolute inset-0 w-full h-full"
            preserveAspectRatio="xMidYMid meet"
            style={{ transform: `scale(${zoom})` }}
          >
            <defs>
              <radialGradient id="halo">
                <stop offset="0%" stopColor="#5aa9ff" stopOpacity="0.5" />
                <stop offset="100%" stopColor="#5aa9ff" stopOpacity="0" />
              </radialGradient>
            </defs>
            {graph.edges
              .filter((e) => visIds.has(e.a) && visIds.has(e.b))
              .map((e, i) => {
                const a = graph.nodes.find((n) => n.id === e.a)!;
                const b = graph.nodes.find((n) => n.id === e.b)!;
                return (
                  <motion.line
                    key={i}
                    initial={{ pathLength: 0, opacity: 0 }}
                    animate={{ pathLength: 1, opacity: 0.5 }}
                    transition={{ delay: i * 0.04, duration: 0.8 }}
                    x1={a.x}
                    y1={a.y}
                    x2={b.x}
                    y2={b.y}
                    stroke={communityMode ? "#ffffff" : "#5aa9ff"}
                    strokeWidth={communityMode ? e.weight * 0.5 : e.weight * 0.3}
                    strokeOpacity={communityMode ? 0.62 : 0.4}
                  />
                );
              })}
            {visible.map((n, i) => (
              <motion.g
                key={n.id}
                initial={{ scale: 0, opacity: 0 }}
                animate={{ scale: 1, opacity: 1 }}
                transition={{ delay: i * 0.05, type: "spring" }}
                onClick={() => setSelectedId(n.id)}
                style={{ cursor: "pointer" }}
              >
                <circle cx={n.x} cy={n.y} r={n.r / 4} fill="url(#halo)" />
                <circle
                  cx={n.x}
                  cy={n.y}
                  r={n.r / 8 + 1.2}
                  fill={TYPE_COLOR[n.type]}
                  stroke={
                    selected?.id === n.id || communityMode ? "white" : "rgba(255,255,255,0.3)"
                  }
                  strokeWidth={selected?.id === n.id ? 0.6 : communityMode ? 0.35 : 0.2}
                />
                <text
                  x={n.x}
                  y={n.y + n.r / 8 + 3}
                  textAnchor="middle"
                  fill="white"
                  fontSize="1.6"
                  opacity="0.85"
                >
                  {n.label.split(" ")[0]}
                </text>
              </motion.g>
            ))}
          </svg>
          <div className="absolute bottom-3 left-3 text-[10px] text-muted-foreground font-mono">
            {visible.length} nodes ·{" "}
            {graph.edges.filter((e) => visIds.has(e.a) && visIds.has(e.b)).length} edges · zoom{" "}
            {Math.round(zoom * 100)}%
          </div>
        </GlassCard>

        <GlassCard className="h-fit">
          {selected ? (
            <>
              <div className="flex items-start justify-between mb-3">
                <div>
                  <div className="text-[10px] uppercase tracking-wider text-muted-foreground">
                    Intelligence Profile
                  </div>
                  <div className="text-base font-semibold mt-0.5">{selected.label}</div>
                  <Badge
                    variant="outline"
                    className="mt-2 capitalize text-[10px] border-primary/40 text-primary"
                  >
                    {selected.type}
                  </Badge>
                </div>
                <button
                  onClick={() => setSelectedId("")}
                  className="text-muted-foreground hover:text-foreground"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>
              <div className="space-y-3 text-xs">
                <div>
                  <div className="text-[10px] uppercase text-muted-foreground mb-1">Risk score</div>
                  <div className="h-2 rounded-full bg-white/10 overflow-hidden">
                    <motion.div
                      initial={{ width: 0 }}
                      animate={{
                        width: `${selected.type === "offender" ? 82 : selected.type === "bank" ? 68 : 54}%`,
                      }}
                      transition={{ duration: 1.2 }}
                      className="h-full bg-gradient-to-r from-warning to-danger"
                    />
                  </div>
                  <div className="text-right text-[10px] font-mono mt-1 text-danger">
                    {selected.type === "offender" ? "82 / 100" : "Context linked"}
                  </div>
                </div>
                <div className="grid grid-cols-2 gap-2">
                  <Stat label="Linked FIRs" v={selected.type === "offender" ? "14" : "4"} />
                  <Stat label="Associates" v={selected.type === "offender" ? "6" : "2"} />
                  <Stat label="Vehicles" v={selected.type === "vehicle" ? "1" : "2"} />
                  <Stat label="Devices" v={selected.type === "phone" ? "1" : "3"} />
                </div>
                <div className="glass rounded-md p-2.5">
                  <div className="text-[10px] uppercase text-muted-foreground mb-1">AI Insight</div>
                  <p className="text-xs">
                    Backend-linked entity profile loaded from the live CrimeSphere graph service.
                    Investigators can pivot from this node into related FIRs, devices, accounts, and
                    group structures.
                  </p>
                </div>
                <Button
                  size="sm"
                  variant="outline"
                  onClick={addInvestigationLink}
                  className="w-full bg-white/5 border-white/10"
                >
                  <Link2 className="w-3.5 h-3.5 mr-1.5" /> Attach new lead to this node
                </Button>
                <Button
                  size="sm"
                  onClick={() => navigate({ to: "/investigator" })}
                  className="w-full bg-primary text-primary-foreground hover:bg-primary/90"
                >
                  Open Detective Workspace
                </Button>
              </div>
            </>
          ) : (
            <div className="text-xs text-muted-foreground text-center py-10">
              Select a node to view intelligence
            </div>
          )}
        </GlassCard>
      </div>

      <Dialog open={isLinkDialogOpen} onOpenChange={setIsLinkDialogOpen}>
        <DialogContent className="max-w-2xl">
          <DialogHeader>
            <DialogTitle>🔗 Add Custom Investigation Link</DialogTitle>
            <DialogDescription>
              Create a new lead or investigation entity and link it to your network
            </DialogDescription>
          </DialogHeader>
          <div className="space-y-4">
            {/* Target Selection */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="text-sm font-medium mb-2 block">Link Target Entity</label>
                <ScrollArea className="h-48 border border-white/10 rounded-md p-2 bg-white/5">
                  <div className="space-y-1">
                    {graph.nodes.map((node) => (
                      <button
                        key={node.id}
                        onClick={() => setLinkTargetId(node.id)}
                        className={cn(
                          "w-full text-left px-3 py-2 rounded-md text-sm transition-colors",
                          linkTargetId === node.id
                            ? "bg-primary text-primary-foreground"
                            : "hover:bg-white/10 text-foreground",
                        )}
                      >
                        <div className="flex items-center gap-2">
                          <span
                            className="w-2.5 h-2.5 rounded-sm"
                            style={{ background: TYPE_COLOR[node.type] }}
                          />
                          <span className="font-medium text-xs">{node.label}</span>
                        </div>
                      </button>
                    ))}
                  </div>
                </ScrollArea>
              </div>

              {/* New Entity Config */}
              <div className="space-y-3">
                <div>
                  <label className="text-sm font-medium mb-2 block">Entity Type</label>
                  <div className="grid grid-cols-2 gap-2">
                    {(
                      ["phone", "bank", "vehicle", "location", "offender", "victim", "org"] as const
                    ).map((type) => (
                      <button
                        key={type}
                        onClick={() => setNewLinkType(type)}
                        className={cn(
                          "py-2 px-2 rounded-md text-xs font-medium transition-colors border",
                          newLinkType === type
                            ? "bg-primary text-primary-foreground border-primary"
                            : "border-white/10 hover:bg-white/10",
                        )}
                      >
                        {type === "phone"
                          ? "📱 SIM"
                          : type === "bank"
                            ? "🏦 Account"
                            : type === "vehicle"
                              ? "🚗 Vehicle"
                              : type === "location"
                                ? "📍 Location"
                                : type === "offender"
                                  ? "👤 Offender"
                                  : type === "victim"
                                    ? "⚠️ Victim"
                                    : "🏢 Org"}
                      </button>
                    ))}
                  </div>
                </div>

                <div>
                  <label className="flex items-center gap-2 text-sm font-medium cursor-pointer">
                    <input
                      type="checkbox"
                      checked={useCustomEntity}
                      onChange={(e) => setUseCustomEntity(e.target.checked)}
                      className="w-4 h-4 rounded accent-primary"
                    />
                    <span>Create Custom Entity</span>
                  </label>
                </div>

                {useCustomEntity && (
                  <div>
                    <label className="text-sm font-medium mb-2 block">Entity Name</label>
                    <Input
                      value={customEntityName}
                      onChange={(e) => setCustomEntityName(e.target.value)}
                      placeholder={`e.g., New lead, Custom ${newLinkType}...`}
                      className="bg-white/5 border-white/10"
                    />
                  </div>
                )}
              </div>
            </div>

            {/* Info Box */}
            {linkTargetId && (
              <div className="bg-primary/10 border border-primary/20 rounded-md p-3 text-xs">
                <div className="font-medium mb-1">Preview:</div>
                <div className="text-muted-foreground">
                  Creates new <span className="text-primary font-medium">{newLinkType}</span> entity
                  {useCustomEntity && customEntityName ? (
                    <>
                      named <span className="text-primary font-medium">"{customEntityName}"</span>
                    </>
                  ) : (
                    <> with auto-generated name</>
                  )}{" "}
                  and links it to{" "}
                  <span className="text-primary font-medium">
                    {graph.nodes.find((n) => n.id === linkTargetId)?.label}
                  </span>
                </div>
              </div>
            )}

            {/* Actions */}
            <div className="flex gap-2 justify-end pt-2">
              <Button
                variant="outline"
                onClick={() => {
                  setIsLinkDialogOpen(false);
                  setLinkTargetId(null);
                  setCustomEntityName("");
                  setUseCustomEntity(false);
                }}
                className="bg-white/5 border-white/10"
              >
                Cancel
              </Button>
              <Button
                onClick={confirmAddLink}
                disabled={!linkTargetId}
                className="bg-primary text-primary-foreground hover:bg-primary/90"
              >
                <Link2 className="w-3.5 h-3.5 mr-1.5" />
                Create Link
              </Button>
            </div>
          </div>
        </DialogContent>
      </Dialog>
    </>
  );
}

function layoutGraph(data: GraphPayload): GraphPayload {
  if (
    data.nodes.every(
      (node) =>
        typeof node.x === "number" && typeof node.y === "number" && typeof node.r === "number",
    )
  ) {
    return data;
  }

  const total = Math.max(data.nodes.length, 1);
  return {
    ...data,
    nodes: data.nodes.map((node, index) => {
      const angle = (index / total) * Math.PI * 2;
      return {
        ...node,
        x: 50 + Math.cos(angle) * 28,
        y: 50 + Math.sin(angle) * 24,
        r: node.type === "offender" ? 18 : node.type === "org" ? 16 : 11,
      };
    }),
  };
}

function Stat({ label, v }: { label: string; v: string }) {
  return (
    <div className="bg-white/5 rounded-md p-2">
      <div className="text-[10px] text-muted-foreground">{label}</div>
      <div className="text-base font-semibold mt-0.5">{v}</div>
    </div>
  );
}
