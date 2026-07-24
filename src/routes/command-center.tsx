import { createFileRoute } from "@tanstack/react-router";
import { AppShell } from "@/components/AppShell";
import { motion, AnimatePresence } from "framer-motion";
import { useEffect, useState } from "react";
import {
  Zap,
  TrendingUp,
  AlertTriangle,
  Users,
  DollarSign,
  Map,
  Brain,
  Radar,
  Activity,
  ArrowRight,
  ChevronRight,
  Search,
  Clock,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import Link from "@tanstack/react-router";
import { cn } from "@/lib/utils";
import {
  CRIME_HOTSPOTS,
  CRIMINAL_NETWORKS,
  FRAUD_ALERTS,
  ACTIVE_INVESTIGATIONS,
  LIVE_ALERTS,
} from "@/lib/mock-datasets";

export const Route = createFileRoute("/command-center")({
  head: () => ({ meta: [{ title: "Command Center - CrimeSphere AI" }] }),
  component: () => (
    <AppShell>
      <CommandCenterPage />
    </AppShell>
  ),
});

interface AnimatedCounter {
  current: number;
  target: number;
}

const AnimatedCounterComponent = ({ target }: { target: number }) => {
  const [current, setCurrent] = useState(0);

  useEffect(() => {
    const interval = setInterval(() => {
      setCurrent((prev) => {
        if (prev >= target) {
          clearInterval(interval);
          return target;
        }
        return Math.min(prev + Math.ceil(target / 10), target);
      });
    }, 50);

    return () => clearInterval(interval);
  }, [target]);

  return <span>{current}</span>;
};

const CommandCenterPage = () => {
  const [selectedAlert, setSelectedAlert] = useState(LIVE_ALERTS[0]);
  const [timeFilter, setTimeFilter] = useState<"24h" | "7d" | "30d">("24h");

  const features = [
    {
      name: "Crime Digital Twin",
      description: "Live intelligence visualization",
      icon: "🗺️",
      color: "from-blue-500 to-cyan-500",
      path: "/crime-twin",
    },
    {
      name: "Detective Copilot",
      description: "AI case analysis",
      icon: "🔍",
      color: "from-purple-500 to-pink-500",
      path: "/investigator",
    },
    {
      name: "Crime Reconstruction",
      description: "Animated event timeline",
      icon: "🎬",
      color: "from-orange-500 to-red-500",
      path: "/crime-reconstruction",
    },
    {
      name: "Multi-Agent Intelligence",
      description: "Parallel AI reasoning",
      icon: "🤖",
      color: "from-green-500 to-emerald-500",
      path: "/multi-agent-intelligence",
    },
    {
      name: "Evidence Graph",
      description: "Semantic relationships",
      icon: "📊",
      color: "from-yellow-500 to-orange-500",
      path: "/evidence-graph",
    },
    {
      name: "Criminal Network",
      description: "Network analysis",
      icon: "🕸️",
      color: "from-red-500 to-rose-500",
      path: "/network",
    },
  ];

  const stats = [
    {
      label: "Active Cases",
      value: ACTIVE_INVESTIGATIONS.length,
      icon: "📋",
      color: "from-blue-500/20 to-blue-600/20",
      trend: "+12%",
    },
    {
      label: "Crime Hotspots",
      value: CRIME_HOTSPOTS.length,
      icon: "📍",
      color: "from-red-500/20 to-red-600/20",
      trend: "+8%",
    },
    {
      label: "Criminal Networks",
      value: CRIMINAL_NETWORKS.length,
      icon: "🕸️",
      color: "from-purple-500/20 to-purple-600/20",
      trend: "-3%",
    },
    {
      label: "Fraud Alerts",
      value: FRAUD_ALERTS.length,
      icon: "💰",
      color: "from-orange-500/20 to-orange-600/20",
      trend: "+5%",
    },
  ];

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-950 via-slate-900 to-slate-900 text-white overflow-hidden">
      {/* Animated Background Grid */}
      <div className="fixed inset-0 opacity-10 pointer-events-none">
        <div className="absolute inset-0 bg-grid-pattern" />
        <motion.div
          animate={{
            backgroundPosition: ["0% 0%", "100% 100%"],
          }}
          transition={{
            duration: 20,
            repeat: Infinity,
            ease: "linear",
          }}
          className="absolute inset-0 bg-gradient-to-br from-blue-500 via-purple-500 to-pink-500"
          style={{ opacity: 0.1 }}
        />
      </div>

      {/* Header */}
      <motion.header
        initial={{ opacity: 0, y: -20 }}
        animate={{ opacity: 1, y: 0 }}
        className="relative border-b border-slate-800 backdrop-blur-md bg-slate-900/50 sticky top-0 z-50"
      >
        <div className="max-w-7xl mx-auto px-6 py-6 flex items-center justify-between">
          <motion.div
            initial={{ opacity: 0, x: -20 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ delay: 0.1 }}
            className="flex items-center gap-3"
          >
            <div className="w-12 h-12 bg-gradient-to-br from-blue-500 to-cyan-500 rounded-lg flex items-center justify-center text-2xl">
              🛡️
            </div>
            <div>
              <h1 className="text-3xl font-black bg-gradient-to-r from-blue-400 via-purple-400 to-pink-400 bg-clip-text text-transparent">
                COMMAND CENTER
              </h1>
              <p className="text-sm text-slate-400">
                National Crime Intelligence Operations
              </p>
            </div>
          </motion.div>

          <motion.div
            initial={{ opacity: 0, x: 20 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ delay: 0.1 }}
            className="flex items-center gap-4"
          >
            <div className="flex items-center gap-2 px-4 py-2 bg-slate-800/50 rounded-lg border border-slate-700">
              <Clock className="w-4 h-4 text-blue-400" />
              <span className="text-sm">{new Date().toLocaleTimeString()}</span>
            </div>
            <Badge className="bg-green-500/30 text-green-300 animate-pulse">
              ● SYSTEM ACTIVE
            </Badge>
          </motion.div>
        </div>
      </motion.header>

      <div className="relative max-w-7xl mx-auto px-6 py-12 space-y-12">
        {/* Hero Stats */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.2 }}
          className="grid grid-cols-2 md:grid-cols-4 gap-4"
        >
          {stats.map((stat, idx) => (
            <motion.div
              key={idx}
              initial={{ opacity: 0, scale: 0.9 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ delay: 0.2 + idx * 0.1 }}
              className={`bg-gradient-to-br ${stat.color} backdrop-blur-md border border-slate-700 p-6 rounded-xl hover:border-slate-600 transition group`}
            >
              <div className="text-3xl mb-2">{stat.icon}</div>
              <p className="text-sm text-slate-400 mb-1">{stat.label}</p>
              <div className="flex items-baseline justify-between">
                <p className="text-3xl font-bold">
                  <AnimatedCounterComponent target={stat.value} />
                </p>
                <Badge className="bg-green-500/30 text-green-300 text-xs">
                  {stat.trend}
                </Badge>
              </div>
            </motion.div>
          ))}
        </motion.div>

        {/* Main Content Grid */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Live Alert Feed */}
          <motion.div
            initial={{ opacity: 0, x: -20 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ delay: 0.3 }}
            className="lg:col-span-1 bg-gradient-to-br from-slate-800/50 to-slate-900/50 backdrop-blur-md border border-slate-700 rounded-xl p-6 h-fit sticky top-24"
          >
            <h2 className="text-xl font-bold mb-4 flex items-center gap-2">
              <Zap className="w-5 h-5 text-yellow-400 animate-pulse" />
              Live Alert Feed
            </h2>

            <div className="space-y-3">
              {LIVE_ALERTS.slice(0, 5).map((alert, idx) => (
                <motion.button
                  key={alert.id}
                  onClick={() => setSelectedAlert(alert)}
                  initial={{ opacity: 0, x: -20 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ delay: 0.3 + idx * 0.05 }}
                  className={cn(
                    "w-full text-left p-3 rounded-lg border-2 transition-all",
                    selectedAlert.id === alert.id
                      ? "border-blue-500 bg-blue-500/20"
                      : "border-slate-700 bg-slate-800/50 hover:border-slate-600"
                  )}
                >
                  <div className="flex items-start gap-2 mb-1">
                    <span className="text-lg">
                      {alert.priority === "critical"
                        ? "🔴"
                        : alert.priority === "high"
                          ? "🟠"
                          : "🟡"}
                    </span>
                    <p className="text-sm font-semibold flex-1">{alert.message}</p>
                  </div>
                  <p className="text-xs text-slate-400 ml-6">{alert.timestamp}</p>
                </motion.button>
              ))}
            </div>

            <Button
              asChild
              className="w-full mt-4 bg-gradient-to-r from-blue-600 to-blue-700 hover:from-blue-700 hover:to-blue-800"
            >
              <a href="/dashboard">
                View Full Feed <ArrowRight className="w-4 h-4 ml-2" />
              </a>
            </Button>
          </motion.div>

          {/* Feature Grid */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.4 }}
            className="lg:col-span-2 space-y-4"
          >
            <h2 className="text-2xl font-bold flex items-center gap-2">
              <Brain className="w-6 h-6 text-purple-400" />
              Intelligence Capabilities
            </h2>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {features.map((feature, idx) => (
                <motion.a
                  key={idx}
                  href={feature.path}
                  initial={{ opacity: 0, scale: 0.9 }}
                  animate={{ opacity: 1, scale: 1 }}
                  transition={{ delay: 0.4 + idx * 0.08 }}
                  whileHover={{ scale: 1.05, y: -5 }}
                  className={`group bg-gradient-to-br ${feature.color} backdrop-blur-md border border-slate-700 p-6 rounded-xl hover:border-slate-600 transition cursor-pointer relative overflow-hidden`}
                >
                  {/* Background Animation */}
                  <motion.div
                    className="absolute inset-0 opacity-0 group-hover:opacity-20 bg-white"
                    initial={{ opacity: 0 }}
                    whileHover={{ opacity: 0.1 }}
                  />

                  <div className="relative z-10">
                    <div className="text-4xl mb-3">{feature.icon}</div>
                    <h3 className="font-bold text-lg mb-1">{feature.name}</h3>
                    <p className="text-sm opacity-90 mb-4">
                      {feature.description}
                    </p>
                    <div className="flex items-center gap-2 text-sm font-semibold opacity-0 group-hover:opacity-100 transition">
                      Launch <ChevronRight className="w-4 h-4" />
                    </div>
                  </div>
                </motion.a>
              ))}
            </div>
          </motion.div>
        </div>

        {/* Key Investigations */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.5 }}
          className="bg-gradient-to-br from-slate-800/50 to-slate-900/50 backdrop-blur-md border border-slate-700 rounded-xl p-8"
        >
          <h2 className="text-2xl font-bold mb-6 flex items-center gap-2">
            <AlertTriangle className="w-6 h-6 text-red-400" />
            Active Priority Investigations
          </h2>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {ACTIVE_INVESTIGATIONS.slice(0, 3).map((inv, idx) => (
              <motion.div
                key={idx}
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.5 + idx * 0.1 }}
                className="p-4 bg-slate-800/50 border border-slate-700 rounded-lg hover:border-slate-600 transition group"
              >
                <div className="flex items-start justify-between mb-3">
                  <div>
                    <p className="font-mono text-sm font-bold text-blue-300">
                      {inv.caseId}
                    </p>
                    <p className="text-sm text-slate-300 mt-1">{inv.caseTitle}</p>
                  </div>
                  <Badge
                    className={cn(
                      inv.status === "active"
                        ? "bg-red-500/30 text-red-300"
                        : inv.status === "pending"
                          ? "bg-yellow-500/30 text-yellow-300"
                          : "bg-slate-500/30 text-slate-300"
                    )}
                  >
                    {inv.status.toUpperCase()}
                  </Badge>
                </div>

                <div className="space-y-2 text-sm mb-4">
                  <div className="flex items-center gap-2 text-slate-400">
                    <Map className="w-4 h-4" />
                    {inv.location}
                  </div>
                  <div className="flex items-center gap-2 text-slate-400">
                    <Users className="w-4 h-4" />
                    {inv.suspectCount} suspects
                  </div>
                  <div className="flex items-center gap-2 text-slate-400">
                    <FileText className="w-4 h-4" />
                    {inv.evidenceCount} evidence items
                  </div>
                </div>

                <div className="mb-3">
                  <div className="flex items-center justify-between mb-1">
                    <span className="text-xs font-semibold">Investigation Score</span>
                    <span className="text-xs font-bold text-blue-300">
                      {inv.investigationScore}%
                    </span>
                  </div>
                  <div className="w-full bg-slate-700 rounded-full h-2">
                    <motion.div
                      layoutId={`score-${idx}`}
                      animate={{ width: `${inv.investigationScore}%` }}
                      className="h-2 bg-gradient-to-r from-blue-500 to-cyan-500 rounded-full"
                    />
                  </div>
                </div>

                <Button
                  size="sm"
                  className="w-full bg-gradient-to-r from-blue-600 to-cyan-600 hover:from-blue-700 hover:to-cyan-700 text-xs"
                  asChild
                >
                  <a href="/investigator">
                    Open Case <ArrowRight className="w-3 h-3 ml-1" />
                  </a>
                </Button>
              </motion.div>
            ))}
          </div>
        </motion.div>

        {/* System Overview */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.6 }}
          className="grid grid-cols-1 md:grid-cols-3 gap-4"
        >
          {[
            {
              title: "AI Decision Support",
              items: [
                "Detective Copilot",
                "Multi-Agent Analysis",
                "Evidence Synthesis",
              ],
              icon: "🤖",
              color: "from-purple-500/20 to-pink-500/20",
            },
            {
              title: "Real-time Visualization",
              items: [
                "Crime Digital Twin",
                "Network Analysis",
                "Evidence Graph",
              ],
              icon: "📊",
              color: "from-blue-500/20 to-cyan-500/20",
            },
            {
              title: "Advanced Analytics",
              items: ["Crime Reconstruction", "Forecasting", "Pattern Detection"],
              icon: "📈",
              color: "from-green-500/20 to-emerald-500/20",
            },
          ].map((section, idx) => (
            <motion.div
              key={idx}
              initial={{ opacity: 0, scale: 0.9 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ delay: 0.6 + idx * 0.1 }}
              className={`bg-gradient-to-br ${section.color} backdrop-blur-md border border-slate-700 rounded-xl p-6`}
            >
              <div className="flex items-center gap-3 mb-4">
                <span className="text-3xl">{section.icon}</span>
                <h3 className="font-bold">{section.title}</h3>
              </div>
              <ul className="space-y-2">
                {section.items.map((item, idx) => (
                  <li key={idx} className="flex items-center gap-2 text-sm">
                    <ChevronRight className="w-4 h-4 text-blue-400" />
                    {item}
                  </li>
                ))}
              </ul>
            </motion.div>
          ))}
        </motion.div>

        {/* Footer CTA */}
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.7 }}
          className="relative overflow-hidden rounded-xl border border-slate-700"
        >
          <div className="absolute inset-0 bg-gradient-to-r from-blue-600 via-purple-600 to-pink-600 opacity-50" />
          <div className="relative z-10 bg-slate-900/90 backdrop-blur-md p-12 text-center">
            <motion.h2
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.8 }}
              className="text-4xl font-black mb-4"
            >
              Powered by Advanced AI Intelligence
            </motion.h2>
            <motion.p
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.85 }}
              className="text-slate-300 mb-8 text-lg"
            >
              Multi-agent reasoning, real-time visualization, and explainable AI
              for next-generation crime investigation.
            </motion.p>
            <motion.div
              initial={{ opacity: 0, scale: 0.9 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ delay: 0.9 }}
              className="flex gap-4 justify-center"
            >
              <Button
                asChild
                size="lg"
                className="bg-gradient-to-r from-blue-600 to-cyan-600 hover:from-blue-700 hover:to-cyan-700 text-white font-bold"
              >
                <a href="/crime-twin">
                  Launch Crime Twin <Radar className="w-5 h-5 ml-2" />
                </a>
              </Button>
              <Button
                asChild
                size="lg"
                variant="outline"
                className="border-slate-600 hover:bg-slate-800"
              >
                <a href="/dashboard">
                  View Dashboard <Activity className="w-5 h-5 ml-2" />
                </a>
              </Button>
            </motion.div>
          </div>
        </motion.div>

        {/* System Status */}
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.95 }}
          className="border-t border-slate-800 pt-8 grid grid-cols-2 md:grid-cols-4 gap-4 text-center text-sm text-slate-400"
        >
          {[
            { label: "System Status", value: "✓ ONLINE" },
            { label: "AI Engines", value: "5 Active" },
            { label: "Data Sources", value: "Real-time" },
            { label: "Uptime", value: "99.9%" },
          ].map((stat, idx) => (
            <motion.div
              key={idx}
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ delay: 1.0 + idx * 0.05 }}
            >
              <p className="text-xs opacity-70">{stat.label}</p>
              <p className="font-semibold text-slate-200">{stat.value}</p>
            </motion.div>
          ))}
        </motion.div>
      </div>
    </div>
  );
};

// Need to import FileText since we use it
import { FileText } from "lucide-react";
