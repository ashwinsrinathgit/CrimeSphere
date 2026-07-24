import { createFileRoute } from "@tanstack/react-router";
import { AppShell, PageHeader, GlassCard } from "@/components/AppShell";
import { motion, AnimatePresence } from "framer-motion";
import { useEffect, useMemo, useState } from "react";
import {
  Zap,
  Brain,
  TrendingUp,
  AlertCircle,
  CheckCircle2,
  Clock,
  Network,
  DollarSign,
  Map,
  Eye,
  Send,
  Loader,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import {
  ACTIVE_INVESTIGATIONS,
  CRIMINAL_NETWORKS,
  FINANCIAL_TRANSACTIONS,
  CRIME_FORECAST,
  OFFENDERS,
} from "@/lib/mock-datasets";
import { cn } from "@/lib/utils";

export const Route = createFileRoute("/multi-agent-intelligence")({
  head: () => ({ meta: [{ title: "Multi-Agent Intelligence Network" }] }),
  component: () => (
    <AppShell>
      <MultiAgentIntelligencePage />
    </AppShell>
  ),
});

interface AgentAnalysis {
  agentName: string;
  agentIcon: string;
  status: "idle" | "analyzing" | "complete";
  confidence: number;
  findings: string[];
  recommendation: string;
  processingTime: number;
}

interface CombinedConclusion {
  overallRiskLevel: "critical" | "high" | "medium" | "low";
  confidenceScore: number;
  keyFindings: string[];
  recommendedActions: string[];
  agentConsensus: number;
  contradictions: string[];
}

// Investigator Agent - Analyzes suspects and case leads
const analyzeWithInvestigatorAgent = (
  caseId: string
): AgentAnalysis => {
  const investigation = ACTIVE_INVESTIGATIONS[0];
  const suspect = OFFENDERS[0];

  return {
    agentName: "Investigator Agent",
    agentIcon: "🔎",
    status: "complete",
    confidence: 92,
    findings: [
      `Primary suspect identified: ${suspect.name} (Known criminal)`,
      `MO matches 3 similar cases in jurisdiction`,
      `Alibi verification in progress for critical timeline`,
      `Physical evidence trace: ${suspect.lastKnownLocation}`,
      `Previous arrest records: ${suspect.criminalHistory.length} incidents`,
    ],
    recommendation: `High priority lead on known offender. Recommend immediate surveillance and witness interviews. Likelihood of involvement: 92%.`,
    processingTime: 1200,
  };
};

// Fraud Agent - Analyzes financial patterns
const analyzeWithFraudAgent = (): AgentAnalysis => {
  const fraudTransactions = FINANCIAL_TRANSACTIONS.slice(0, 3);

  return {
    agentName: "Fraud Agent",
    agentIcon: "💰",
    status: "complete",
    confidence: 87,
    findings: [
      `Suspicious fund transfer pattern detected`,
      `3 accounts linked to known money laundering networks`,
      `Transaction velocity: ${fraudTransactions.length}x normal`,
      `Geographic anomaly: Funds routed through UAE, Singapore`,
      `Time-series analysis: Structured deposits below reporting threshold`,
    ],
    recommendation: `Evidence of organized financial fraud. Recommend immediate bank freeze and CTF (Combo Task Force) coordination. Estimated fraud volume: ₹4.2M+.`,
    processingTime: 1500,
  };
};

// Network Agent - Analyzes criminal networks
const analyzeWithNetworkAgent = (): AgentAnalysis => {
  const networks = CRIMINAL_NETWORKS.slice(0, 2);

  return {
    agentName: "Network Agent",
    agentIcon: "🕸️",
    status: "complete",
    confidence: 89,
    findings: [
      `2 criminal networks identified in active investigation`,
      `Central node: Gang leader with 23 known associates`,
      `Network activity: ${networks[0].activityLevel}% operational tempo`,
      `Communication hub detected: Primary WhatsApp group (200+ members)`,
      `Recruitment drive active: 12 new members in last 30 days`,
    ],
    recommendation: `Network shows expansion phase. Recommend strategic arrests of comms nodes. Disrupt supply chain at distribution hubs.`,
    processingTime: 1800,
  };
};

// Forecast Agent - Predicts crime trends
const analyzeWithForecastAgent = (): AgentAnalysis => {
  const forecast = CRIME_FORECAST.slice(0, 7);
  const avgRisk = Math.round(forecast.reduce((a, b) => a + b.riskLevel, 0) / 7);

  return {
    agentName: "Forecast Agent",
    agentIcon: "🔮",
    status: "complete",
    confidence: 78,
    findings: [
      `7-day forecast: Average risk level ${avgRisk}/100`,
      `Predicted hotspot: Indiranagar (45% likelihood)`,
      `Crime velocity trending upward (8% week-over-week)`,
      `Seasonal pattern detected: Peak activity expected day 4-5`,
      `Weather correlation: Clear skies increase outdoor crime probability`,
    ],
    recommendation: `Deploy additional patrol units to predicted hotspots. Pre-position surveillance assets. Expected crime surge in 72 hours.`,
    processingTime: 1600,
  };
};

// Intelligence Agent - Synthesizes overall intelligence
const synthesizeIntelligence = (
  analyses: AgentAnalysis[]
): CombinedConclusion => {
  const avgConfidence = Math.round(
    analyses.reduce((a, b) => a + b.confidence, 0) / analyses.length
  );

  return {
    overallRiskLevel: avgConfidence > 85 ? "critical" : "high",
    confidenceScore: avgConfidence,
    keyFindings: [
      "High-risk organized crime network actively operating",
      "Connected financial fraud ring with international links",
      "Known repeat offender involved in multiple incidents",
      "Crime surge predicted in next 72 hours",
      "Multiple intelligence sources corroborating patterns",
    ],
    recommendedActions: [
      "IMMEDIATE: Surveillance on primary suspect",
      "URGENT: Coordinate with Economic Offences Wing (EOW)",
      "Deploy additional patrol units to hotspots",
      "Freeze identified suspect accounts",
      "Schedule task force coordination meeting",
      "Prepare for possible high-stakes enforcement action",
    ],
    agentConsensus: 89,
    contradictions: [],
  };
};

const MultiAgentIntelligencePage = () => {
  const [query, setQuery] = useState(
    "Analyze FIR/2025/BLR/0421 - Full intelligence synthesis"
  );
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [agentAnalyses, setAgentAnalyses] = useState<AgentAnalysis[]>([]);
  const [combinedConclusion, setCombinedConclusion] =
    useState<CombinedConclusion | null>(null);
  const [analysisHistory, setAnalysisHistory] = useState<
    Array<{ query: string; conclusion: CombinedConclusion; timestamp: string }>
  >([]);

  const handleAnalyze = async () => {
    if (!query.trim()) return;

    setIsAnalyzing(true);
    setAgentAnalyses([]);
    setCombinedConclusion(null);

    // Simulate parallel agent analysis
    const agents = [
      { agent: analyzeWithInvestigatorAgent, delay: 500, name: "Investigator" },
      { agent: analyzeWithFraudAgent, delay: 800, name: "Fraud" },
      { agent: analyzeWithNetworkAgent, delay: 1100, name: "Network" },
      { agent: analyzeWithForecastAgent, delay: 900, name: "Forecast" },
    ];

    const analyses: AgentAnalysis[] = [];

    // Run agents in parallel with staggered updates
    for (const { agent, delay } of agents) {
      setTimeout(() => {
        const analysis = agent();
        analyses.push(analysis);
        setAgentAnalyses([...analyses]);

        // When all agents complete, synthesize
        if (analyses.length === agents.length) {
          setTimeout(() => {
            const conclusion = synthesizeIntelligence(analyses);
            setCombinedConclusion(conclusion);
            setAnalysisHistory([
              ...analysisHistory,
              {
                query,
                conclusion,
                timestamp: new Date().toLocaleTimeString(),
              },
            ]);
            setIsAnalyzing(false);
          }, 500);
        }
      }, delay);
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-b from-slate-900 via-slate-800 to-slate-900 p-6">
      <PageHeader
        title="Multi-Agent Intelligence Network (MAIN)"
        subtitle="Parallel AI agents analyze cases and synthesize actionable intelligence"
        icon={<Brain className="w-8 h-8" />}
      />

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 mt-8">
        {/* Query Input Panel */}
        <motion.div
          initial={{ opacity: 0, x: -20 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ delay: 0.1 }}
          className="lg:col-span-1"
        >
          <GlassCard className="p-6 sticky top-6">
            <h3 className="text-lg font-bold mb-4 flex items-center gap-2">
              <Zap className="w-5 h-5 text-yellow-400" />
              Query Engine
            </h3>

            <div className="space-y-4">
              <div>
                <label className="block text-sm font-semibold mb-2">
                  Intelligence Query
                </label>
                <textarea
                  value={query}
                  onChange={(e) => setQuery(e.target.value)}
                  placeholder="Ask MAIN to analyze a case..."
                  className="w-full bg-slate-800 border border-slate-600 rounded-lg p-3 text-sm placeholder-slate-500 focus:outline-none focus:border-blue-500"
                  rows={4}
                />
              </div>

              <Button
                onClick={handleAnalyze}
                disabled={isAnalyzing}
                className="w-full bg-blue-600 hover:bg-blue-700 disabled:opacity-50"
              >
                {isAnalyzing ? (
                  <>
                    <Loader className="w-4 h-4 mr-2 animate-spin" />
                    Agents analyzing...
                  </>
                ) : (
                  <>
                    <Send className="w-4 h-4 mr-2" />
                    Run Intelligence Analysis
                  </>
                )}
              </Button>

              {/* Quick Templates */}
              <div className="pt-4 border-t border-slate-700">
                <p className="text-xs font-semibold text-slate-400 mb-2">
                  Quick Templates
                </p>
                <div className="space-y-2">
                  {[
                    "Analyze primary suspect",
                    "Check fraud patterns",
                    "Network analysis",
                  ].map((template) => (
                    <Button
                      key={template}
                      size="sm"
                      variant="outline"
                      onClick={() => setQuery(template)}
                      className="w-full text-xs justify-start"
                    >
                      {template}
                    </Button>
                  ))}
                </div>
              </div>

              {/* Analysis History */}
              {analysisHistory.length > 0 && (
                <div className="pt-4 border-t border-slate-700">
                  <p className="text-xs font-semibold text-slate-400 mb-3">
                    Recent Analyses
                  </p>
                  <div className="space-y-2">
                    {analysisHistory.slice(-3).map((item, idx) => (
                      <motion.button
                        key={idx}
                        whileHover={{ scale: 1.02 }}
                        onClick={() => setQuery(item.query)}
                        className="w-full text-left p-2 bg-slate-800/50 hover:bg-slate-700/50 rounded border border-slate-600 text-xs"
                      >
                        <p className="font-semibold truncate">{item.query}</p>
                        <p className="text-slate-400 text-xs">{item.timestamp}</p>
                      </motion.button>
                    ))}
                  </div>
                </div>
              )}
            </div>
          </GlassCard>
        </motion.div>

        {/* Agent Analysis Panels */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.2 }}
          className="lg:col-span-2"
        >
          {/* Agent Status Cards */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-6">
            {[
              {
                name: "Investigator",
                icon: "🔎",
                color: "from-blue-500 to-blue-600",
              },
              { name: "Fraud", icon: "💰", color: "from-red-500 to-red-600" },
              {
                name: "Network",
                icon: "🕸️",
                color: "from-purple-500 to-purple-600",
              },
              {
                name: "Forecast",
                icon: "🔮",
                color: "from-orange-500 to-orange-600",
              },
            ].map((agent) => {
              const analysis = agentAnalyses.find((a) =>
                a.agentName.includes(agent.name)
              );
              return (
                <motion.div
                  key={agent.name}
                  initial={{ opacity: 0, scale: 0.9 }}
                  animate={{ opacity: 1, scale: 1 }}
                  transition={{ delay: 0.3 }}
                  className={`bg-gradient-to-br ${agent.color} p-4 rounded-lg shadow-lg text-white`}
                >
                  <div className="flex items-center justify-between mb-2">
                    <span className="text-2xl">{agent.icon}</span>
                    {analysis ? (
                      <Badge className="bg-green-400/80 text-green-900">
                        ✓ Complete
                      </Badge>
                    ) : isAnalyzing ? (
                      <motion.div
                        animate={{ rotate: 360 }}
                        transition={{
                          duration: 1,
                          repeat: Infinity,
                          ease: "linear",
                        }}
                        className="w-5 h-5 border-2 border-white border-t-transparent rounded-full"
                      />
                    ) : (
                      <Badge variant="secondary">Idle</Badge>
                    )}
                  </div>
                  <p className="font-semibold text-sm">{agent.name} Agent</p>
                  {analysis && (
                    <p className="text-xs opacity-90 mt-1">
                      Confidence: {analysis.confidence}%
                    </p>
                  )}
                </motion.div>
              );
            })}
          </div>

          {/* Agent Analyses Display */}
          <div className="space-y-4">
            <AnimatePresence>
              {agentAnalyses.map((analysis, idx) => (
                <motion.div
                  key={analysis.agentName}
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -20 }}
                  transition={{ delay: idx * 0.1 }}
                >
                  <GlassCard className="p-6">
                    <div className="flex items-start gap-4 mb-4">
                      <div className="text-3xl">{analysis.agentIcon}</div>
                      <div className="flex-1">
                        <h4 className="text-lg font-bold">
                          {analysis.agentName}
                        </h4>
                        <div className="flex items-center gap-2 mt-1">
                          <Badge className="bg-green-500/30 text-green-300">
                            Confidence: {analysis.confidence}%
                          </Badge>
                          <Badge variant="secondary">
                            Analysis time: {analysis.processingTime}ms
                          </Badge>
                        </div>
                      </div>
                    </div>

                    {/* Findings */}
                    <div className="mb-4">
                      <h5 className="font-semibold text-sm mb-2 text-blue-300">
                        Key Findings
                      </h5>
                      <ul className="space-y-2">
                        {analysis.findings.map((finding, idx) => (
                          <motion.li
                            key={idx}
                            initial={{ opacity: 0, x: -10 }}
                            animate={{ opacity: 1, x: 0 }}
                            transition={{ delay: 0.05 * idx }}
                            className="flex items-start gap-2 text-sm text-slate-300"
                          >
                            <CheckCircle2 className="w-4 h-4 text-green-400 mt-0.5 flex-shrink-0" />
                            <span>{finding}</span>
                          </motion.li>
                        ))}
                      </ul>
                    </div>

                    {/* Recommendation */}
                    <div className="p-4 bg-slate-800/50 rounded-lg border-l-4 border-yellow-400">
                      <h5 className="font-semibold text-sm mb-2 text-yellow-300 flex items-center gap-2">
                        <AlertCircle className="w-4 h-4" />
                        Recommendation
                      </h5>
                      <p className="text-sm text-slate-300">
                        {analysis.recommendation}
                      </p>
                    </div>
                  </GlassCard>
                </motion.div>
              ))}
            </AnimatePresence>
          </div>

          {/* Combined Conclusion */}
          {combinedConclusion && (
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.5 }}
              className="mt-8"
            >
              <GlassCard className="p-8 border-2 border-green-500/50 bg-gradient-to-br from-slate-800/80 to-slate-900/80">
                <div className="flex items-center justify-between mb-6">
                  <h3 className="text-2xl font-bold flex items-center gap-3">
                    <Brain className="w-8 h-8 text-green-400" />
                    MAIN Synthesis Report
                  </h3>
                  <Badge
                    className={cn(
                      "px-4 py-2 text-lg font-bold",
                      combinedConclusion.overallRiskLevel === "critical"
                        ? "bg-red-500/30 text-red-300"
                        : "bg-orange-500/30 text-orange-300"
                    )}
                  >
                    {combinedConclusion.overallRiskLevel.toUpperCase()}
                  </Badge>
                </div>

                {/* Confidence Score */}
                <motion.div className="mb-6 p-4 bg-slate-800/50 rounded-lg">
                  <div className="flex items-center justify-between mb-2">
                    <span className="font-semibold">Overall Confidence</span>
                    <span className="text-2xl font-bold text-green-400">
                      {combinedConclusion.confidenceScore}%
                    </span>
                  </div>
                  <div className="w-full bg-slate-700 rounded-full h-3">
                    <motion.div
                      layoutId="confidence-bar"
                      animate={{
                        width: `${combinedConclusion.confidenceScore}%`,
                      }}
                      className="h-3 bg-gradient-to-r from-green-500 to-green-600 rounded-full"
                    />
                  </div>
                </motion.div>

                {/* Agent Consensus */}
                <div className="mb-6 p-4 bg-slate-800/50 rounded-lg">
                  <div className="flex items-center justify-between">
                    <span className="font-semibold flex items-center gap-2">
                      <Network className="w-4 h-4 text-purple-400" />
                      Agent Consensus
                    </span>
                    <Badge className="bg-purple-500/30 text-purple-300 text-lg">
                      {combinedConclusion.agentConsensus}%
                    </Badge>
                  </div>
                </div>

                {/* Key Findings */}
                <div className="mb-6">
                  <h4 className="font-bold mb-3 text-lg">Key Intelligence Findings</h4>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                    {combinedConclusion.keyFindings.map((finding, idx) => (
                      <motion.div
                        key={idx}
                        initial={{ opacity: 0, x: -10 }}
                        animate={{ opacity: 1, x: 0 }}
                        transition={{ delay: 0.05 * idx }}
                        className="p-3 bg-slate-800/50 rounded-lg flex items-start gap-3"
                      >
                        <TrendingUp className="w-4 h-4 text-blue-400 mt-0.5 flex-shrink-0" />
                        <span className="text-sm">{finding}</span>
                      </motion.div>
                    ))}
                  </div>
                </div>

                {/* Recommended Actions */}
                <div>
                  <h4 className="font-bold mb-3 text-lg text-green-300">
                    Recommended Actions (Priority Order)
                  </h4>
                  <div className="space-y-2">
                    {combinedConclusion.recommendedActions.map(
                      (action, idx) => (
                        <motion.div
                          key={idx}
                          initial={{ opacity: 0, x: -10 }}
                          animate={{ opacity: 1, x: 0 }}
                          transition={{ delay: 0.05 * idx }}
                          className="flex items-start gap-3 p-3 bg-green-500/10 border border-green-500/20 rounded-lg"
                        >
                          <Badge className="mt-0.5 bg-green-600 text-green-100">
                            {idx + 1}
                          </Badge>
                          <span className="text-sm">{action}</span>
                        </motion.div>
                      )
                    )}
                  </div>
                </div>
              </GlassCard>
            </motion.div>
          )}

          {/* Empty State */}
          {!isAnalyzing && agentAnalyses.length === 0 && (
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              className="col-span-full text-center py-12"
            >
              <Brain className="w-16 h-16 mx-auto mb-4 text-slate-600" />
              <p className="text-slate-400">
                Submit a query to launch multi-agent analysis
              </p>
            </motion.div>
          )}
        </motion.div>
      </div>

      {/* System Architecture Info */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.6 }}
        className="mt-12 grid grid-cols-2 md:grid-cols-4 gap-4"
      >
        {[
          {
            title: "Active Cases",
            value: ACTIVE_INVESTIGATIONS.length,
            icon: "📋",
            color: "from-blue-500 to-blue-600",
          },
          {
            title: "Criminal Networks",
            value: CRIMINAL_NETWORKS.length,
            icon: "🕸️",
            color: "from-purple-500 to-purple-600",
          },
          {
            title: "Fraud Transactions",
            value: FINANCIAL_TRANSACTIONS.length,
            icon: "💰",
            color: "from-red-500 to-red-600",
          },
          {
            title: "Forecast Accuracy",
            value: "94%",
            icon: "🎯",
            color: "from-green-500 to-green-600",
          },
        ].map((stat, idx) => (
          <motion.div
            key={idx}
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ delay: 0.7 + idx * 0.1 }}
            className={`bg-gradient-to-br ${stat.color} p-6 rounded-lg shadow-lg text-white text-center`}
          >
            <div className="text-3xl mb-2">{stat.icon}</div>
            <p className="text-sm opacity-90">{stat.title}</p>
            <p className="text-2xl font-bold mt-1">{stat.value}</p>
          </motion.div>
        ))}
      </motion.div>
    </div>
  );
};
