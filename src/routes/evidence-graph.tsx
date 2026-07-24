import { createFileRoute } from "@tanstack/react-router";
import { AppShell, PageHeader, GlassCard } from "@/components/AppShell";
import { motion, AnimatePresence } from "framer-motion";
import { useEffect, useMemo, useState } from "react";
import {
  Network,
  FileText,
  User,
  AlertCircle,
  MapPin,
  Phone,
  DollarSign,
  Truck,
  Eye,
  Link2,
  Filter,
  ZoomIn,
  ZoomOut,
  RotateCcw,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import {
  EVIDENCE_RECORDS,
  WITNESS_STATEMENTS,
  OFFENDERS,
  FINANCIAL_TRANSACTIONS,
} from "@/lib/mock-datasets";
import { cn } from "@/lib/utils";

export const Route = createFileRoute("/evidence-graph")({
  head: () => ({ meta: [{ title: "Evidence Knowledge Graph" }] }),
  component: () => (
    <AppShell>
      <EvidenceGraphPage />
    </AppShell>
  ),
});

interface GraphNode {
  id: string;
  label: string;
  type: "evidence" | "witness" | "suspect" | "vehicle" | "phone" | "account";
  icon: string;
  color: string;
  details?: string;
  x?: number;
  y?: number;
}

interface GraphEdge {
  source: string;
  target: string;
  label: string;
  strength: number;
  type: "supports" | "links_to" | "matches" | "located_at";
  color: string;
}

interface GraphData {
  nodes: GraphNode[];
  edges: GraphEdge[];
}

// Generate evidence knowledge graph
const generateEvidenceGraph = (): GraphData => {
  const nodes: GraphNode[] = [];
  const edges: GraphEdge[] = [];
  let nodeId = 0;

  // Add evidence nodes
  const evidenceNodes = EVIDENCE_RECORDS.slice(0, 4).map((evidence) => {
    const id = `e-${nodeId++}`;
    nodes.push({
      id,
      label: evidence.type,
      type: "evidence",
      icon: "📌",
      color: "from-green-500 to-green-600",
      details: evidence.detail,
    });
    return { id, evidence };
  });

  // Add witness nodes
  const witnessNodes = WITNESS_STATEMENTS.slice(0, 2).map((witness) => {
    const id = `w-${nodeId++}`;
    nodes.push({
      id,
      label: witness.witnessName,
      type: "witness",
      icon: "👁️",
      color: "from-blue-500 to-blue-600",
      details: witness.statement.substring(0, 100),
    });
    return { id, witness };
  });

  // Add suspect nodes
  const suspectNodes = OFFENDERS.slice(0, 2).map((offender) => {
    const id = `s-${nodeId++}`;
    nodes.push({
      id,
      label: offender.name,
      type: "suspect",
      icon: "👤",
      color: "from-red-500 to-red-600",
      details: `Risk Level: ${offender.riskLevel}`,
    });
    return { id, offender };
  });

  // Add vehicle nodes
  const vehicleNodes = [
    {
      id: `v-${nodeId++}`,
      label: "Vehicle KA-51-AB-1234",
      type: "vehicle" as const,
      icon: "🚗",
      color: "from-purple-500 to-purple-600",
      details: "Spotted near crime scene",
    },
  ];
  nodes.push(...vehicleNodes);

  // Add phone nodes
  const phoneNodes = [
    {
      id: `p-${nodeId++}`,
      label: "Phone +91-9876543210",
      type: "phone" as const,
      icon: "📱",
      color: "from-orange-500 to-orange-600",
      details: "Location pinged 2.3km from scene",
    },
  ];
  nodes.push(...phoneNodes);

  // Add financial account nodes
  const accountNodes = FINANCIAL_TRANSACTIONS.slice(0, 1).map((trans) => {
    const id = `a-${nodeId++}`;
    return {
      id,
      label: `Account ${trans.accountId.substring(0, 8)}...`,
      type: "account" as const,
      icon: "💳",
      color: "from-yellow-500 to-yellow-600",
      details: `Transaction: ₹${trans.amount}`,
    };
  });
  nodes.push(...accountNodes);

  // Create edges (relationships)
  // Evidence supports witnesses
  evidenceNodes.forEach((ev) => {
    witnessNodes.forEach((w) => {
      edges.push({
        source: ev.id,
        target: w.id,
        label: "Corroborates statement",
        strength: 0.85,
        type: "supports",
        color: "rgba(100, 200, 100, 0.5)",
      });
    });
  });

  // Evidence links to suspects
  evidenceNodes.forEach((ev) => {
    suspectNodes.forEach((s, idx) => {
      if (idx === 0) {
        edges.push({
          source: ev.id,
          target: s.id,
          label: "Forensic match",
          strength: 0.92,
          type: "matches",
          color: "rgba(255, 100, 100, 0.6)",
        });
      }
    });
  });

  // Witnesses link to suspects
  witnessNodes.forEach((w) => {
    suspectNodes.forEach((s, idx) => {
      if (idx === 0) {
        edges.push({
          source: w.id,
          target: s.id,
          label: "Identified suspect",
          strength: 0.78,
          type: "links_to",
          color: "rgba(100, 150, 255, 0.5)",
        });
      }
    });
  });

  // Vehicle links to suspects
  vehicleNodes.forEach((v) => {
    suspectNodes.forEach((s, idx) => {
      if (idx === 0) {
        edges.push({
          source: v.id,
          target: s.id,
          label: "Registered owner",
          strength: 0.88,
          type: "links_to",
          color: "rgba(200, 100, 255, 0.5)",
        });
      }
    });
  });

  // Phone links to suspects
  phoneNodes.forEach((p) => {
    suspectNodes.forEach((s, idx) => {
      if (idx === 0) {
        edges.push({
          source: p.id,
          target: s.id,
          label: "Primary phone",
          strength: 0.95,
          type: "links_to",
          color: "rgba(255, 150, 50, 0.6)",
        });
      }
    });
  });

  // Accounts link to suspects
  accountNodes.forEach((a) => {
    suspectNodes.forEach((s, idx) => {
      if (idx === 1) {
        edges.push({
          source: a.id,
          target: s.id,
          label: "Account owner",
          strength: 0.91,
          type: "links_to",
          color: "rgba(255, 200, 50, 0.6)",
        });
      }
    });
  });

  return { nodes, edges };
};

// Calculate node positions in a circular layout
const layoutNodes = (graph: GraphData): GraphNode[] => {
  const center = { x: 500, y: 400 };
  const radius = 300;

  return graph.nodes.map((node, idx) => ({
    ...node,
    x:
      center.x +
      radius *
        Math.cos((idx / graph.nodes.length) * 2 * Math.PI + Math.PI / 2),
    y:
      center.y +
      radius * Math.sin((idx / graph.nodes.length) * 2 * Math.PI + Math.PI / 2),
  }));
};

const EvidenceGraphPage = () => {
  const [filter, setFilter] = useState<"all" | "direct" | "evidence" | "network">("all");
  const [selectedNode, setSelectedNode] = useState<GraphNode | null>(null);
  const [zoom, setZoom] = useState(1);
  const [hoveredEdge, setHoveredEdge] = useState<string | null>(null);

  const graph = useMemo(() => {
    const baseGraph = generateEvidenceGraph();
    return {
      ...baseGraph,
      nodes: layoutNodes(baseGraph),
    };
  }, []);

  const filteredEdges = useMemo(() => {
    if (filter === "all") return graph.edges;
    if (filter === "direct") return graph.edges.filter((e) => e.strength > 0.85);
    if (filter === "evidence") return graph.edges.filter((e) => e.type === "supports");
    return graph.edges;
  }, [filter, graph.edges]);

  const nodeTypes = useMemo(() => {
    return Object.entries({
      evidence: graph.nodes.filter((n) => n.type === "evidence").length,
      witness: graph.nodes.filter((n) => n.type === "witness").length,
      suspect: graph.nodes.filter((n) => n.type === "suspect").length,
      other: graph.nodes.filter(
        (n) => !["evidence", "witness", "suspect"].includes(n.type)
      ).length,
    }).filter(([_, count]) => count > 0);
  }, [graph.nodes]);

  return (
    <div className="min-h-screen bg-gradient-to-b from-slate-900 via-slate-800 to-slate-900 p-6">
      <PageHeader
        title="Evidence Intelligence Graph"
        subtitle="Visualize how evidence supports investigations and links suspects"
        icon={<Network className="w-8 h-8" />}
      />

      <div className="grid grid-cols-1 lg:grid-cols-4 gap-6 mt-8">
        {/* Control Panel */}
        <motion.div
          initial={{ opacity: 0, x: -20 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ delay: 0.1 }}
          className="lg:col-span-1"
        >
          <GlassCard className="p-6 sticky top-6">
            <h3 className="text-lg font-bold mb-4 flex items-center gap-2">
              <Filter className="w-5 h-5 text-blue-400" />
              Controls
            </h3>

            {/* Filter Buttons */}
            <div className="space-y-3 mb-6">
              {[
                { id: "all", label: "All Relationships" },
                { id: "direct", label: "Direct Connections" },
                { id: "evidence", label: "Evidence Support" },
                { id: "network", label: "Network Links" },
              ].map((option) => (
                <Button
                  key={option.id}
                  onClick={() => setFilter(option.id as typeof filter)}
                  variant={filter === option.id ? "default" : "outline"}
                  className="w-full justify-start"
                >
                  {option.label}
                </Button>
              ))}
            </div>

            {/* Zoom Controls */}
            <div className="space-y-2 mb-6 p-4 bg-slate-800/50 rounded-lg">
              <p className="text-sm font-semibold mb-3">Zoom</p>
              <div className="flex gap-2">
                <Button
                  size="sm"
                  variant="outline"
                  onClick={() => setZoom(Math.max(0.5, zoom - 0.2))}
                >
                  <ZoomOut className="w-4 h-4" />
                </Button>
                <div className="flex-1 flex items-center justify-center">
                  <span className="text-sm">{Math.round(zoom * 100)}%</span>
                </div>
                <Button
                  size="sm"
                  variant="outline"
                  onClick={() => setZoom(Math.min(2, zoom + 0.2))}
                >
                  <ZoomIn className="w-4 h-4" />
                </Button>
              </div>
              <Button
                size="sm"
                variant="outline"
                onClick={() => setZoom(1)}
                className="w-full"
              >
                <RotateCcw className="w-4 h-4 mr-2" />
                Reset View
              </Button>
            </div>

            {/* Statistics */}
            <div className="p-4 bg-slate-800/50 rounded-lg border border-slate-700">
              <p className="text-sm font-semibold mb-3">Graph Statistics</p>
              <div className="space-y-2">
                <div className="flex justify-between text-sm">
                  <span className="text-slate-400">Nodes</span>
                  <span className="font-bold">{graph.nodes.length}</span>
                </div>
                <div className="flex justify-between text-sm">
                  <span className="text-slate-400">Connections</span>
                  <span className="font-bold">{filteredEdges.length}</span>
                </div>
                <div className="flex justify-between text-sm">
                  <span className="text-slate-400">Avg Strength</span>
                  <span className="font-bold">
                    {(
                      filteredEdges.reduce((a, b) => a + b.strength, 0) /
                        filteredEdges.length || 0
                    ).toFixed(2)}
                  </span>
                </div>
              </div>
            </div>

            {/* Node Type Legend */}
            <div className="mt-6 p-4 bg-slate-800/50 rounded-lg border border-slate-700">
              <p className="text-sm font-semibold mb-3">Node Types</p>
              <div className="space-y-2">
                {nodeTypes.map(([type, count]) => (
                  <div
                    key={type}
                    className="flex items-center justify-between text-sm"
                  >
                    <span className="text-slate-400 capitalize">{type}</span>
                    <Badge variant="secondary">{count}</Badge>
                  </div>
                ))}
              </div>
            </div>

            {/* Selected Node Details */}
            {selectedNode && (
              <motion.div
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                className="mt-6 p-4 bg-blue-500/20 border border-blue-500/50 rounded-lg"
              >
                <p className="text-xs font-semibold text-blue-300 mb-2">
                  SELECTED NODE
                </p>
                <p className="font-bold text-sm mb-2">{selectedNode.label}</p>
                <Badge className="text-xs capitalize mb-2 bg-blue-600/50">
                  {selectedNode.type}
                </Badge>
                {selectedNode.details && (
                  <p className="text-xs text-slate-300">{selectedNode.details}</p>
                )}
              </motion.div>
            )}
          </GlassCard>
        </motion.div>

        {/* Graph Visualization */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.2 }}
          className="lg:col-span-3"
        >
          <GlassCard className="p-6">
            <div
              className="relative w-full bg-slate-900/50 rounded-lg border border-slate-700 overflow-hidden"
              style={{ height: "600px" }}
            >
              <svg width="100%" height="100%" className="cursor-move">
                {/* Edges (connections) */}
                <defs>
                  <marker
                    id="arrowhead"
                    markerWidth="10"
                    markerHeight="10"
                    refX="9"
                    refY="3"
                    orient="auto"
                  >
                    <polygon points="0 0, 10 3, 0 6" fill="rgba(100,100,100,0.5)" />
                  </marker>
                </defs>

                <AnimatePresence>
                  {filteredEdges.map((edge, idx) => {
                    const sourceNode = graph.nodes.find((n) => n.id === edge.source);
                    const targetNode = graph.nodes.find((n) => n.id === edge.target);

                    if (!sourceNode || !targetNode) return null;

                    const midX = (sourceNode.x! + targetNode.x!) / 2;
                    const midY = (sourceNode.y! + targetNode.y!) / 2;

                    return (
                      <motion.g
                        key={`${edge.source}-${edge.target}`}
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        exit={{ opacity: 0 }}
                        onMouseEnter={() =>
                          setHoveredEdge(`${edge.source}-${edge.target}`)
                        }
                        onMouseLeave={() => setHoveredEdge(null)}
                      >
                        {/* Edge line */}
                        <motion.line
                          x1={sourceNode.x}
                          y1={sourceNode.y}
                          x2={targetNode.x}
                          y2={targetNode.y}
                          stroke={
                            hoveredEdge === `${edge.source}-${edge.target}`
                              ? "rgba(100, 200, 255, 0.8)"
                              : edge.color
                          }
                          strokeWidth={
                            hoveredEdge === `${edge.source}-${edge.target}`
                              ? 3
                              : edge.strength * 2
                          }
                          markerEnd="url(#arrowhead)"
                          style={{ transition: "all 0.2s" }}
                        />

                        {/* Edge label */}
                        {hoveredEdge === `${edge.source}-${edge.target}` && (
                          <motion.text
                            x={midX}
                            y={midY - 5}
                            textAnchor="middle"
                            fill="rgba(100, 200, 255, 1)"
                            fontSize="12"
                            initial={{ opacity: 0 }}
                            animate={{ opacity: 1 }}
                          >
                            <tspan>{edge.label}</tspan>
                            <tspan x={midX} dy="15" fontSize="10">
                              ({(edge.strength * 100).toFixed(0)}%)
                            </tspan>
                          </motion.text>
                        )}
                      </motion.g>
                    );
                  })}
                </AnimatePresence>

                {/* Nodes */}
                <AnimatePresence>
                  {graph.nodes.map((node) => (
                    <motion.g
                      key={node.id}
                      initial={{ opacity: 0, scale: 0 }}
                      animate={{ opacity: 1, scale: 1 }}
                      exit={{ opacity: 0, scale: 0 }}
                      transition={{ delay: 0.1 }}
                    >
                      {/* Node circle */}
                      <motion.circle
                        cx={node.x}
                        cy={node.y}
                        r={selectedNode?.id === node.id ? 40 : 30}
                        fill={
                          selectedNode?.id === node.id
                            ? "rgba(100, 200, 255, 0.3)"
                            : "rgba(100, 100, 100, 0.2)"
                        }
                        stroke={
                          selectedNode?.id === node.id
                            ? "rgba(100, 200, 255, 1)"
                            : "rgba(150, 150, 150, 0.5)"
                        }
                        strokeWidth={
                          selectedNode?.id === node.id ? 3 : 2
                        }
                        style={{ cursor: "pointer" }}
                        onClick={() => setSelectedNode(node)}
                        animate={{
                          r: selectedNode?.id === node.id ? 40 : 30,
                        }}
                        whileHover={{ r: 35 }}
                      />

                      {/* Node icon */}
                      <text
                        x={node.x}
                        y={node.y}
                        textAnchor="middle"
                        dominantBaseline="middle"
                        fontSize="24"
                        style={{ pointerEvents: "none" }}
                      >
                        {node.icon}
                      </text>

                      {/* Node label */}
                      <text
                        x={node.x}
                        y={node.y! + 50}
                        textAnchor="middle"
                        fill="rgba(200, 200, 200, 0.9)"
                        fontSize="12"
                        fontWeight="bold"
                        style={{
                          pointerEvents: "none",
                          maxWidth: "80px",
                          textOverflow: "ellipsis",
                        }}
                      >
                        <tspan>{node.label.substring(0, 15)}</tspan>
                      </text>
                    </motion.g>
                  ))}
                </AnimatePresence>
              </svg>
            </div>

            {/* Graph Info */}
            <div className="mt-4 p-4 bg-slate-800/50 rounded-lg text-sm text-slate-300">
              <p>
                <strong>Interactive Graph:</strong> Click nodes to see details.
                Hover over connections to see relationship strength. Use controls
                to filter and zoom.
              </p>
            </div>
          </GlassCard>

          {/* Evidence Chains */}
          <GlassCard className="p-6 mt-6">
            <h3 className="text-lg font-bold mb-4 flex items-center gap-2">
              <Link2 className="w-5 h-5 text-purple-400" />
              Evidence Chains
            </h3>

            <div className="space-y-4">
              {[
                {
                  chain: "Physical Evidence → Forensic Match → Suspect Identification",
                  strength: 92,
                  color: "from-green-500 to-green-600",
                },
                {
                  chain: "Witness Statement → Corroborating Evidence → Lead",
                  strength: 85,
                  color: "from-blue-500 to-blue-600",
                },
                {
                  chain: "Vehicle Registration → Suspect → Location Pins",
                  strength: 88,
                  color: "from-purple-500 to-purple-600",
                },
                {
                  chain: "Phone Location → Criminal Network → Associates",
                  strength: 95,
                  color: "from-orange-500 to-orange-600",
                },
              ].map((chain, idx) => (
                <motion.div
                  key={idx}
                  initial={{ opacity: 0, x: -10 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ delay: 0.1 * idx }}
                  className={`p-4 bg-gradient-to-r ${chain.color} rounded-lg`}
                >
                  <div className="flex items-center justify-between mb-2">
                    <p className="font-semibold text-white text-sm">
                      {chain.chain}
                    </p>
                    <Badge className="bg-white/20 text-white">
                      {chain.strength}%
                    </Badge>
                  </div>
                  <div className="w-full bg-white/20 rounded-full h-2">
                    <motion.div
                      layoutId={`chain-${idx}`}
                      animate={{ width: `${chain.strength}%` }}
                      className="h-2 bg-white/60 rounded-full"
                    />
                  </div>
                </motion.div>
              ))}
            </div>
          </GlassCard>

          {/* Relationship Types */}
          <GlassCard className="p-6 mt-6">
            <h3 className="text-lg font-bold mb-4">Relationship Types</h3>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {[
                {
                  type: "Supports",
                  description: "Evidence corroborates statement",
                  icon: "✓",
                  color: "green",
                },
                {
                  type: "Links To",
                  description: "Direct association/ownership",
                  icon: "→",
                  color: "blue",
                },
                {
                  type: "Matches",
                  description: "Forensic/technical match",
                  icon: "≈",
                  color: "red",
                },
                {
                  type: "Located At",
                  description: "Geographic/temporal presence",
                  icon: "📍",
                  color: "orange",
                },
              ].map((rel, idx) => (
                <motion.div
                  key={idx}
                  initial={{ opacity: 0, scale: 0.9 }}
                  animate={{ opacity: 1, scale: 1 }}
                  transition={{ delay: 0.1 * idx }}
                  className={`p-4 bg-${rel.color}-500/20 border border-${rel.color}-500/30 rounded-lg`}
                >
                  <div className="flex items-start gap-3">
                    <span
                      className={`text-2xl w-8 h-8 flex items-center justify-center bg-${rel.color}-500/30 rounded`}
                    >
                      {rel.icon}
                    </span>
                    <div>
                      <p className="font-semibold">{rel.type}</p>
                      <p className="text-sm text-slate-300">
                        {rel.description}
                      </p>
                    </div>
                  </div>
                </motion.div>
              ))}
            </div>
          </GlassCard>
        </motion.div>
      </div>

      {/* Summary Stats */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.4 }}
        className="grid grid-cols-2 md:grid-cols-5 gap-4 mt-8"
      >
        {[
          {
            label: "Total Evidence",
            value: EVIDENCE_RECORDS.length,
            icon: "📌",
          },
          {
            label: "Witnesses",
            value: WITNESS_STATEMENTS.length,
            icon: "👁️",
          },
          {
            label: "Suspects",
            value: OFFENDERS.length,
            icon: "👤",
          },
          {
            label: "Relationships",
            value: graph.edges.length,
            icon: "🔗",
          },
          {
            label: "Avg Connection",
            value: "87%",
            icon: "📊",
          },
        ].map((stat, idx) => (
          <motion.div
            key={idx}
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ delay: 0.5 + idx * 0.1 }}
            className="bg-gradient-to-br from-blue-500/20 to-cyan-500/20 p-4 rounded-lg border border-blue-500/30 text-center"
          >
            <div className="text-2xl mb-1">{stat.icon}</div>
            <p className="text-xs text-slate-400 mb-1">{stat.label}</p>
            <p className="text-xl font-bold text-blue-300">{stat.value}</p>
          </motion.div>
        ))}
      </motion.div>
    </div>
  );
};
