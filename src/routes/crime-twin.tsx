import { createFileRoute } from "@tanstack/react-router";
import { AppShell, PageHeader, GlassCard } from "@/components/AppShell";
import { motion } from "framer-motion";
import { useEffect, useMemo, useState } from "react";
import {
  Map,
  Layers,
  Play,
  Pause,
  RotateCcw,
  AlertTriangle,
  TrendingUp,
  Activity,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Slider } from "@/components/ui/slider";
import {
  CRIME_HOTSPOTS,
  CRIMINAL_NETWORKS,
  FRAUD_ALERTS,
  ACTIVE_INVESTIGATIONS,
  CRIME_FORECAST,
  LIVE_ALERTS,
} from "@/lib/mock-datasets";
import { useCrimeSphereQuery } from "@/lib/crimesphere-api";
import { cn } from "@/lib/utils";

export const Route = createFileRoute("/crime-twin")({
  head: () => ({ meta: [{ title: "Crime Digital Twin" }] }),
  component: () => (
    <AppShell>
      <CrimeTwinPage />
    </AppShell>
  ),
});

type Hotspot = {
  id: string;
  lat: number;
  lng: number;
  intensity: number;
  crimeName: string;
  count: number;
};

type NetworkActivity = {
  id: string;
  name: string;
  activityLevel: number;
  members: number;
  location: string;
};

type FraudAlert = {
  id: string;
  location: string;
  amount: number;
  riskLevel: "critical" | "high" | "medium" | "low";
  description: string;
};

type Investigation = {
  id: string;
  caseId: string;
  location: string;
  status: "active" | "pending" | "cold";
  priority: number;
};

type CrimeTwinPayload = {
  hotspots: Hotspot[];
  networks: NetworkActivity[];
  fraudAlerts: FraudAlert[];
  investigations: Investigation[];
  forecast: Array<{ day: number; riskLevel: number }>;
  alerts: Array<{
    id: string;
    message: string;
    type: "crime" | "fraud" | "network" | "investigation";
    timestamp: string;
    priority: "critical" | "high" | "medium";
  }>;
};

// Mock data - Now using enhanced datasets
const MOCK_DATA: CrimeTwinPayload = {
  hotspots: CRIME_HOTSPOTS.map((h) => ({
    id: h.id,
    lat: h.lat,
    lng: h.lng,
    intensity: h.intensity,
    crimeName: h.crimeName,
    count: h.count,
  })),
  networks: CRIMINAL_NETWORKS.map((n) => ({
    id: n.id,
    name: n.name,
    activityLevel: n.activityLevel,
    members: n.members,
    location: n.location,
  })),
  fraudAlerts: FRAUD_ALERTS.slice(0, 3).map((f) => ({
    id: f.id,
    location: f.location,
    amount: f.amount,
    riskLevel: f.riskLevel as "critical" | "high" | "medium" | "low",
    description: f.description,
  })),
  investigations: ACTIVE_INVESTIGATIONS.map((inv) => ({
    id: inv.id,
    caseId: inv.caseId,
    location: inv.location,
    status: inv.status as "active" | "pending" | "cold",
    priority: inv.priority,
  })),
  forecast: CRIME_FORECAST.slice(0, 7),
  alerts: LIVE_ALERTS.map((a) => ({
    id: a.id,
    message: a.message,
    type: a.type as "crime" | "fraud" | "network" | "investigation",
    timestamp: a.timestamp,
    priority: a.priority as "critical" | "high" | "medium",
  })),
};

function CrimeTwinPage() {
  const [layers, setLayers] = useState({
    hotspots: true,
    networks: true,
    fraud: true,
    investigations: true,
    forecast: true,
  });
  const [isPlaying, setIsPlaying] = useState(false);
  const [timeRange, setTimeRange] = useState([30]); // 30 days
  const [playbackTime, setPlaybackTime] = useState(0);
  const { data } = useCrimeSphereQuery<CrimeTwinPayload>(
    ["crime-twin"],
    "/data/crime-twin/overview",
    MOCK_DATA,
  );

  const stats = useMemo(
    () => ({
      hotspots: data.hotspots.length,
      networks: data.networks.length,
      fraudAlerts: data.fraudAlerts.length,
      investigations: data.investigations.filter((i) => i.status === "active").length,
      totalCases: data.hotspots.reduce((sum, h) => sum + h.count, 0) + data.fraudAlerts.length,
    }),
    [data],
  );

  const totalRiskLevel = useMemo(
    () =>
      Math.round(
        (data.hotspots.reduce((sum, h) => sum + h.intensity, 0) / (data.hotspots.length * 100)) *
          100,
      ),
    [data],
  );

  useEffect(() => {
    if (!isPlaying) return;
    const interval = setInterval(() => {
      setPlaybackTime((t) => (t + 1) % (timeRange[0] * 24));
    }, 100);
    return () => clearInterval(interval);
  }, [isPlaying, timeRange]);

  return (
    <>
      <PageHeader
        title="🎯 Crime Digital Twin"
        subtitle="Live intelligence visualization — real-time hotspots, networks, fraud activity, and active investigations across Karnataka."
        actions={
          <>
            <Button
              variant="outline"
              size="sm"
              onClick={() => setIsPlaying(!isPlaying)}
              className="bg-white/5 border-white/10"
            >
              {isPlaying ? (
                <>
                  <Pause className="w-3.5 h-3.5 mr-1.5" /> Pause
                </>
              ) : (
                <>
                  <Play className="w-3.5 h-3.5 mr-1.5" /> Play
                </>
              )}
            </Button>
            <Button
              variant="outline"
              size="sm"
              onClick={() => setPlaybackTime(0)}
              className="bg-white/5 border-white/10"
            >
              <RotateCcw className="w-3.5 h-3.5 mr-1.5" /> Reset
            </Button>
          </>
        }
      />

      <div className="grid lg:grid-cols-4 gap-3 mb-4">
        {/* KPI Cards */}
        <GlassCard>
          <div className="flex items-start justify-between">
            <div>
              <div className="text-[10px] uppercase tracking-wider text-muted-foreground">
                Total Cases
              </div>
              <motion.div
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                className="text-3xl font-bold mt-1"
              >
                {stats.totalCases}
              </motion.div>
            </div>
            <AlertTriangle className="w-5 h-5 text-danger" />
          </div>
        </GlassCard>

        <GlassCard>
          <div className="flex items-start justify-between">
            <div>
              <div className="text-[10px] uppercase tracking-wider text-muted-foreground">
                Crime Hotspots
              </div>
              <motion.div
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                className="text-3xl font-bold mt-1"
              >
                {stats.hotspots}
              </motion.div>
            </div>
            <Map className="w-5 h-5 text-warning" />
          </div>
        </GlassCard>

        <GlassCard>
          <div className="flex items-start justify-between">
            <div>
              <div className="text-[10px] uppercase tracking-wider text-muted-foreground">
                Active Investigations
              </div>
              <motion.div
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                className="text-3xl font-bold mt-1"
              >
                {stats.investigations}
              </motion.div>
            </div>
            <Activity className="w-5 h-5 text-primary" />
          </div>
        </GlassCard>

        <GlassCard>
          <div className="flex items-start justify-between">
            <div>
              <div className="text-[10px] uppercase tracking-wider text-muted-foreground">
                Risk Level
              </div>
              <motion.div
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                className="text-3xl font-bold mt-1"
              >
                {totalRiskLevel}%
              </motion.div>
            </div>
            <TrendingUp className="w-5 h-5 text-danger" />
          </div>
        </GlassCard>
      </div>

      <div className="grid lg:grid-cols-3 gap-4">
        {/* Main Map Area */}
        <GlassCard className="lg:col-span-2">
          <div className="flex items-center justify-between mb-4">
            <div>
              <div className="text-xs uppercase tracking-wider text-muted-foreground mb-1">
                Intelligence Map
              </div>
              <div className="text-sm font-medium">
                {isPlaying
                  ? `Day ${Math.floor(playbackTime / 24) + 1} of ${timeRange[0]}`
                  : "Paused"}
              </div>
            </div>
            <Badge variant="outline">Live Feed</Badge>
          </div>

          {/* Playback Timeline */}
          <div className="space-y-3">
            <Slider
              value={[playbackTime]}
              onValueChange={(val) => setPlaybackTime(val[0])}
              max={timeRange[0] * 24}
              step={1}
              className="w-full"
            />
            <div className="flex justify-between text-[10px] text-muted-foreground">
              <span>Day 1</span>
              <span>Day {Math.floor(timeRange[0] / 2)}</span>
              <span>Day {timeRange[0]}</span>
            </div>
          </div>

          {/* Map Visualization */}
          <div className="mt-4 relative h-64 bg-gradient-to-br from-blue-900/20 to-indigo-900/20 rounded-lg border border-white/10 overflow-hidden">
            <svg viewBox="0 0 100 100" className="absolute inset-0 w-full h-full opacity-30">
              <defs>
                <radialGradient id="hotspotGradient">
                  <stop offset="0%" stopColor="#ef4444" stopOpacity="0.8" />
                  <stop offset="100%" stopColor="#ef4444" stopOpacity="0" />
                </radialGradient>
              </defs>
              {layers.hotspots &&
                data.hotspots.map((h, i) => (
                  <motion.circle
                    key={h.id}
                    cx={(h.lng + 77.2) * 50}
                    cy={(h.lat - 12) * 50 + 50}
                    r={h.intensity / 20}
                    fill="url(#hotspotGradient)"
                    initial={{ r: 0, opacity: 0 }}
                    animate={{
                      r: h.intensity / 20 + Math.sin(playbackTime / 10) * 2,
                      opacity: 1,
                    }}
                    transition={{ delay: i * 0.1 }}
                  />
                ))}

              {layers.networks &&
                data.networks.map((n, i) => (
                  <motion.circle
                    key={n.id}
                    cx={Math.random() * 50 + 25}
                    cy={Math.random() * 50 + 25}
                    r={3}
                    fill="#a78bfa"
                    initial={{ scale: 0 }}
                    animate={{ scale: 1 }}
                    transition={{ delay: i * 0.15 }}
                  />
                ))}

              {layers.investigations &&
                data.investigations.map((inv, i) => (
                  <motion.rect
                    key={inv.id}
                    x={Math.random() * 80 + 10}
                    y={Math.random() * 80 + 10}
                    width="2"
                    height="2"
                    fill="#10b981"
                    initial={{ opacity: 0 }}
                    animate={{ opacity: [0.5, 1, 0.5] }}
                    transition={{
                      repeat: Infinity,
                      duration: 2,
                      delay: i * 0.1,
                    }}
                  />
                ))}
            </svg>

            <div className="absolute bottom-3 left-3 text-[10px] text-muted-foreground font-mono">
              Live Data • {data.hotspots.length} hotspots • {data.networks.length} networks
            </div>
          </div>

          {/* Layer Controls */}
          <div className="mt-4 grid grid-cols-5 gap-2">
            {(["hotspots", "networks", "fraud", "investigations", "forecast"] as const).map(
              (layer) => (
                <Button
                  key={layer}
                  size="sm"
                  variant={layers[layer] ? "default" : "outline"}
                  onClick={() =>
                    setLayers({
                      ...layers,
                      [layer]: !layers[layer],
                    })
                  }
                  className={cn(
                    "text-xs",
                    !layers[layer] && "bg-white/5 border-white/10 text-muted-foreground",
                  )}
                >
                  {layer === "hotspots"
                    ? "🔴 Hotspots"
                    : layer === "networks"
                      ? "🟣 Networks"
                      : layer === "fraud"
                        ? "💰 Fraud"
                        : layer === "investigations"
                          ? "🔍 Investigations"
                          : "📈 Forecast"}
                </Button>
              ),
            )}
          </div>
        </GlassCard>

        {/* Right Panel - Alerts & Intelligence */}
        <div className="space-y-4">
          {/* Live Alert Feed */}
          <GlassCard className="max-h-96">
            <div className="text-xs uppercase tracking-wider text-muted-foreground mb-3">
              Live Alert Feed
            </div>
            <div className="space-y-2 max-h-80 overflow-y-auto">
              {data.alerts.map((alert, i) => (
                <motion.div
                  key={alert.id}
                  initial={{ opacity: 0, x: 20 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ delay: i * 0.1 }}
                  className={cn(
                    "p-2.5 rounded-md text-xs border-l-2",
                    alert.priority === "critical"
                      ? "bg-danger/10 border-danger/50"
                      : alert.priority === "high"
                        ? "bg-warning/10 border-warning/50"
                        : "bg-primary/10 border-primary/50",
                  )}
                >
                  <div className="font-medium line-clamp-2">{alert.message}</div>
                  <div className="text-[10px] text-muted-foreground mt-1">{alert.timestamp}</div>
                </motion.div>
              ))}
            </div>
          </GlassCard>

          {/* Crime Hotspots List */}
          <GlassCard>
            <div className="text-xs uppercase tracking-wider text-muted-foreground mb-3">
              Top Hotspots
            </div>
            <div className="space-y-2">
              {data.hotspots.slice(0, 3).map((h) => (
                <div key={h.id} className="flex items-start justify-between">
                  <div>
                    <div className="text-xs font-medium">{h.crimeName}</div>
                    <div className="text-[10px] text-muted-foreground">{h.count} cases</div>
                  </div>
                  <div className="w-12 h-1.5 bg-white/10 rounded-full overflow-hidden">
                    <motion.div
                      initial={{ width: 0 }}
                      animate={{ width: `${h.intensity}%` }}
                      transition={{ duration: 0.8 }}
                      className="h-full bg-gradient-to-r from-warning to-danger"
                    />
                  </div>
                </div>
              ))}
            </div>
          </GlassCard>

          {/* Criminal Networks */}
          <GlassCard>
            <div className="text-xs uppercase tracking-wider text-muted-foreground mb-3">
              Active Networks
            </div>
            <div className="space-y-2">
              {data.networks.slice(0, 2).map((n) => (
                <motion.div
                  key={n.id}
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  className="p-2 rounded-md bg-white/5 border border-white/10"
                >
                  <div className="text-xs font-medium">{n.name}</div>
                  <div className="text-[10px] text-muted-foreground">
                    {n.members} members • {n.location}
                  </div>
                  <div className="text-[10px] font-mono text-primary mt-1">
                    Activity: {n.activityLevel}%
                  </div>
                </motion.div>
              ))}
            </div>
          </GlassCard>
        </div>
      </div>
    </>
  );
}
