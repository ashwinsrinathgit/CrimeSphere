import { createFileRoute } from "@tanstack/react-router";
import { AppShell, PageHeader, GlassCard } from "@/components/AppShell";
import { motion } from "framer-motion";
import {
  FileText,
  Search,
  AlertTriangle,
  MapPin,
  Users,
  Banknote,
  ArrowUpRight,
  ArrowDownRight,
  Sparkles,
  Activity,
} from "lucide-react";
import {
  AreaChart,
  Area,
  PieChart,
  Pie,
  Cell,
  BarChart,
  Bar,
  Tooltip,
  ResponsiveContainer,
  XAxis,
  YAxis,
  CartesianGrid,
  Legend,
  LineChart,
  Line,
} from "recharts";
import {
  KPIs,
  crimeTrend,
  crimeCategories,
  districtCrime,
  alerts,
  recommendations,
  firs,
} from "@/lib/mock";
import { Counter } from "@/components/Counter";
import { Badge } from "@/components/ui/badge";
import { cn } from "@/lib/utils";
import { useCrimeSphereQuery } from "@/lib/crimesphere-api";

export const Route = createFileRoute("/dashboard")({
  head: () => ({ meta: [{ title: "Command Center · CrimeSphere AI" }] }),
  component: () => (
    <AppShell>
      <Dashboard />
    </AppShell>
  ),
});

const ICON: Record<string, React.ComponentType<{ className?: string }>> = {
  FileText,
  Search,
  AlertTriangle,
  MapPin,
  Users,
  Banknote,
};

function Dashboard() {
  const { data } = useCrimeSphereQuery(["dashboard"], "/dashboard", {
    kpis: KPIs,
    crimeTrend,
    crimeCategories,
    districtCrime,
    alerts,
    recommendations,
    firs,
  });

  return (
    <>
      <PageHeader
        title="Command Center"
        subtitle="Real-time situational awareness · Karnataka State · Updated 12s ago"
        actions={
          <Badge variant="outline" className="border-success/40 text-success">
            <span className="w-1.5 h-1.5 rounded-full bg-success animate-pulse mr-2" /> LIVE
          </Badge>
        }
      />

      {/* KPIs */}
      <div className="grid grid-cols-2 md:grid-cols-3 xl:grid-cols-6 gap-3 mb-6">
        {data.kpis.map((k, i) => {
          const Icon = ICON[k.icon];
          const up = k.delta >= 0;
          return (
            <motion.div
              key={k.label}
              initial={{ opacity: 0, y: 16 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: i * 0.05 }}
              whileHover={{ y: -3 }}
              className="glass rounded-xl p-4 relative overflow-hidden group"
            >
              <div className="absolute -top-6 -right-6 w-24 h-24 bg-primary/10 blur-2xl rounded-full group-hover:bg-primary/20 transition-all" />
              <div className="flex items-center justify-between relative">
                <Icon className="w-4 h-4 text-primary" />
                <span
                  className={cn(
                    "text-[10px] font-mono flex items-center gap-0.5",
                    up ? "text-success" : "text-danger",
                  )}
                >
                  {up ? (
                    <ArrowUpRight className="w-3 h-3" />
                  ) : (
                    <ArrowDownRight className="w-3 h-3" />
                  )}{" "}
                  {Math.abs(k.delta)}%
                </span>
              </div>
              <div className="text-2xl font-semibold mt-3 tracking-tight">
                <Counter to={k.value} />
              </div>
              <div className="text-[11px] uppercase tracking-wider text-muted-foreground mt-1">
                {k.label}
              </div>
            </motion.div>
          );
        })}
      </div>

      {/* Charts row */}
      <div className="grid lg:grid-cols-3 gap-4 mb-6">
        <GlassCard className="lg:col-span-2">
          <div className="flex items-center justify-between mb-4">
            <div>
              <div className="text-sm font-medium">Crime Trend — last 12 months</div>
              <div className="text-xs text-muted-foreground">
                IPC offenses vs cybercrime · monthly
              </div>
            </div>
            <Badge variant="outline" className="text-[10px] border-primary/40 text-primary">
              FY 2025
            </Badge>
          </div>
          <ResponsiveContainer width="100%" height={260}>
            <AreaChart data={data.crimeTrend}>
              <defs>
                <linearGradient id="g1" x1="0" x2="0" y1="0" y2="1">
                  <stop offset="0%" stopColor="#5aa9ff" stopOpacity={0.6} />
                  <stop offset="100%" stopColor="#5aa9ff" stopOpacity={0} />
                </linearGradient>
                <linearGradient id="g2" x1="0" x2="0" y1="0" y2="1">
                  <stop offset="0%" stopColor="#22d3ee" stopOpacity={0.5} />
                  <stop offset="100%" stopColor="#22d3ee" stopOpacity={0} />
                </linearGradient>
              </defs>
              <CartesianGrid strokeOpacity={0.08} />
              <XAxis dataKey="month" stroke="#94a3b8" fontSize={11} />
              <YAxis stroke="#94a3b8" fontSize={11} />
              <Tooltip
                contentStyle={{
                  background: "#0b1224",
                  border: "1px solid rgba(255,255,255,0.1)",
                  borderRadius: 8,
                }}
              />
              <Area
                type="monotone"
                dataKey="ipc"
                stroke="#5aa9ff"
                fill="url(#g1)"
                strokeWidth={2}
              />
              <Area
                type="monotone"
                dataKey="cyber"
                stroke="#22d3ee"
                fill="url(#g2)"
                strokeWidth={2}
              />
            </AreaChart>
          </ResponsiveContainer>
        </GlassCard>

        <GlassCard>
          <div className="text-sm font-medium mb-1">Crime Categories</div>
          <div className="text-xs text-muted-foreground mb-2">Share by type</div>
          <ResponsiveContainer width="100%" height={240}>
            <PieChart>
              <Pie
                data={data.crimeCategories}
                dataKey="value"
                innerRadius={55}
                outerRadius={90}
                paddingAngle={3}
              >
                {data.crimeCategories.map((c) => (
                  <Cell key={c.name} fill={c.color} />
                ))}
              </Pie>
              <Tooltip
                contentStyle={{
                  background: "#0b1224",
                  border: "1px solid rgba(255,255,255,0.1)",
                  borderRadius: 8,
                }}
              />
            </PieChart>
          </ResponsiveContainer>
          <div className="grid grid-cols-2 gap-1 text-[11px] mt-1">
            {data.crimeCategories.map((c) => (
              <div key={c.name} className="flex items-center gap-1.5 text-muted-foreground">
                <span className="w-2 h-2 rounded-sm" style={{ background: c.color }} /> {c.name}
              </div>
            ))}
          </div>
        </GlassCard>
      </div>

      <div className="grid lg:grid-cols-3 gap-4 mb-6">
        <GlassCard className="lg:col-span-2">
          <div className="text-sm font-medium mb-1">District Crime Distribution</div>
          <div className="text-xs text-muted-foreground mb-3">Reported cases · last 30 days</div>
          <ResponsiveContainer width="100%" height={240}>
            <BarChart data={data.districtCrime}>
              <CartesianGrid strokeOpacity={0.08} />
              <XAxis dataKey="district" stroke="#94a3b8" fontSize={11} />
              <YAxis stroke="#94a3b8" fontSize={11} />
              <Tooltip
                contentStyle={{
                  background: "#0b1224",
                  border: "1px solid rgba(255,255,255,0.1)",
                  borderRadius: 8,
                }}
              />
              <Bar dataKey="cases" fill="#5aa9ff" radius={[6, 6, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </GlassCard>

        <GlassCard>
          <div className="flex items-center gap-2 mb-3">
            <Sparkles className="w-4 h-4 text-primary" />
            <div className="text-sm font-medium">AI Recommendations</div>
          </div>
          <div className="space-y-2">
            {data.recommendations.map((r, i) => (
              <motion.div
                key={i}
                initial={{ opacity: 0, x: 10 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: i * 0.1 }}
                className="text-xs p-3 rounded-lg bg-white/5 border border-white/10 hover:border-primary/40 transition-colors"
              >
                <span className="text-primary font-mono text-[10px] mr-1">
                  AI-{(i + 1).toString().padStart(2, "0")}
                </span>
                {r}
              </motion.div>
            ))}
          </div>
        </GlassCard>
      </div>

      {/* Bottom widgets */}
      <div className="grid lg:grid-cols-3 gap-4">
        <GlassCard>
          <div className="flex items-center gap-2 mb-3">
            <AlertTriangle className="w-4 h-4 text-danger" />
            <div className="text-sm font-medium">Recent Alerts</div>
          </div>
          <div className="space-y-2">
            {data.alerts.map((a) => (
              <div key={a.id} className="flex items-start gap-3 p-2.5 rounded-lg hover:bg-white/5">
                <span
                  className={cn(
                    "mt-1 w-2 h-2 rounded-full shrink-0",
                    a.type === "Critical"
                      ? "bg-danger pulse-ring"
                      : a.type === "High"
                        ? "bg-warning"
                        : "bg-primary",
                  )}
                />
                <div className="flex-1">
                  <div className="text-xs">{a.title}</div>
                  <div className="text-[10px] text-muted-foreground mt-0.5">
                    {a.type} · {a.time}
                  </div>
                </div>
              </div>
            ))}
          </div>
        </GlassCard>

        <GlassCard className="lg:col-span-2">
          <div className="flex items-center justify-between mb-3">
            <div className="flex items-center gap-2">
              <Activity className="w-4 h-4 text-primary" />
              <div className="text-sm font-medium">Active Cases</div>
            </div>
            <span className="text-xs text-muted-foreground">{data.firs.length} of 1,284</span>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full text-xs">
              <thead className="text-muted-foreground border-b border-white/10">
                <tr>
                  <th className="text-left font-medium py-2 pr-3">FIR</th>
                  <th className="text-left font-medium py-2 pr-3">Case</th>
                  <th className="text-left font-medium py-2 pr-3">District</th>
                  <th className="text-left font-medium py-2 pr-3">Risk</th>
                  <th className="text-left font-medium py-2 pr-3">Status</th>
                </tr>
              </thead>
              <tbody>
                {data.firs.map((f) => (
                  <tr key={f.id} className="border-b border-white/5 hover:bg-white/5">
                    <td className="py-2 pr-3 font-mono text-[10px] text-primary">{f.id}</td>
                    <td className="py-2 pr-3">{f.title}</td>
                    <td className="py-2 pr-3 text-muted-foreground">{f.dist}</td>
                    <td className="py-2 pr-3">
                      <Badge
                        variant="outline"
                        className={cn(
                          "text-[10px]",
                          f.risk === "Critical" && "border-danger/40 text-danger",
                          f.risk === "High" && "border-warning/40 text-warning",
                          f.risk === "Medium" && "border-primary/40 text-primary",
                        )}
                      >
                        {f.risk}
                      </Badge>
                    </td>
                    <td className="py-2 pr-3 text-muted-foreground">{f.status}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </GlassCard>
      </div>
    </>
  );
}
