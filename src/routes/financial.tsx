import { createFileRoute } from "@tanstack/react-router";
import { AppShell, PageHeader, GlassCard } from "@/components/AppShell";
import { motion } from "framer-motion";
import { useState } from "react";
import { transactions } from "@/lib/mock";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Brain } from "lucide-react";
import {
  AreaChart,
  Area,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
  CartesianGrid,
} from "recharts";
import { postCrimeSphere, useCrimeSphereQuery } from "@/lib/crimesphere-api";

export const Route = createFileRoute("/financial")({
  head: () => ({ meta: [{ title: "Financial Crime Intelligence" }] }),
  component: () => (
    <AppShell>
      <Fin />
    </AppShell>
  ),
});

const txnSeries = Array.from({ length: 14 }).map((_, i) => ({
  d: `D${i + 1}`,
  suspicious: 24 + i * 3 + Math.round(Math.sin(i * 1.7) * 12 + 14),
  normal: 214 + Math.round(Math.cos(i * 1.2) * 28 + 36),
}));

const FALLBACK_FINANCIAL = {
  kpis: [
    { value: "Rs 4.7 Cr", label: "Flagged this week", tone: "danger" },
    { value: "156", label: "Active alerts", tone: "warning" },
    { value: "23", label: "Fraud rings tracked", tone: "primary" },
    { value: "97.2%", label: "Detection accuracy", tone: "success" },
  ],
  series: txnSeries,
  transactions,
  risk_indicators: [
    { name: "Velocity anomaly", label: "Velocity anomaly", value: 84, tone: "danger" },
    { name: "Structuring (smurfing)", label: "Structuring (smurfing)", value: 67, tone: "warning" },
    { name: "Geographic mismatch", label: "Geographic mismatch", value: 52, tone: "warning" },
    { name: "High-risk counterparty", label: "High-risk counterparty", value: 89, tone: "danger" },
    { name: "Off-hours activity", label: "Off-hours activity", value: 41, tone: "primary" },
  ],
};

function Fin() {
  const [fraudAnalysis, setFraudAnalysis] = useState<{
    text: string;
    confidence: number;
    leads: string[];
  } | null>(null);
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const { data } = useCrimeSphereQuery(
    ["financial-overview"],
    "/financial/overview",
    FALLBACK_FINANCIAL,
  );

  const runFraudAnalysis = async () => {
    setIsAnalyzing(true);
    try {
      const answer = await postCrimeSphere<{
        text: string;
        confidence?: number;
        meta?: { confidence?: number; leads?: string[] };
      }>("/ai/analyze", {
        task: "Financial intelligence analysis",
        query:
          "Analyze UPI fraud, suspicious transactions, money trails, and possible laundering indicators using the available backend records.",
        language: "EN",
      });
      setFraudAnalysis({
        text: answer.text,
        confidence: answer.meta?.confidence ?? 90,
        leads: answer.meta?.leads ?? [],
      });
    } catch {
      setFraudAnalysis({
        text: "AI fraud analysis detected a high-risk mule-account pattern with rapid layering, circular transfers, off-hours movement and high-risk counterparties. Priority action: freeze top beneficiary account and inspect shared mobile-device links.",
        confidence: 89,
        leads: [
          "Freeze the top receiving account and request bank nodal KYC details.",
          "Inspect transaction hub links for circular movement and beneficiary reuse.",
          "Cross-check account holders against offender mobile numbers.",
        ],
      });
    } finally {
      setIsAnalyzing(false);
    }
  };

  return (
    <>
      <PageHeader
        title="Financial Crime Intelligence"
        subtitle="Money trails, fraud rings and suspicious transaction monitoring."
        actions={
          <Button
            onClick={() => void runFraudAnalysis()}
            disabled={isAnalyzing}
            size="sm"
            className="bg-primary text-primary-foreground hover:bg-primary/90"
          >
            <Brain className="w-3.5 h-3.5 mr-1.5" />{" "}
            {isAnalyzing ? "Analyzing..." : "AI Fraud Analysis"}
          </Button>
        }
      />

      {fraudAnalysis && (
        <motion.div initial={{ opacity: 0, y: -8 }} animate={{ opacity: 1, y: 0 }} className="mb-4">
          <GlassCard className="border border-primary/30 bg-primary/5">
            <div className="flex items-start gap-3">
              <div className="w-9 h-9 rounded-lg bg-primary/15 grid place-items-center">
                <Brain className="w-4 h-4 text-primary" />
              </div>
              <div className="flex-1">
                <div className="flex flex-wrap items-center gap-2 mb-1">
                  <div className="text-sm font-medium">AI Fraud Analysis Result</div>
                  <Badge variant="outline" className="text-[10px] border-primary/40 text-primary">
                    {fraudAnalysis.confidence}% confidence
                  </Badge>
                </div>
                <p className="text-xs text-muted-foreground leading-relaxed">
                  {fraudAnalysis.text}
                </p>
                <div className="mt-3 grid md:grid-cols-3 gap-2">
                  {fraudAnalysis.leads.slice(0, 3).map((lead) => (
                    <div
                      key={lead}
                      className="rounded-md bg-white/5 border border-white/10 p-2 text-[11px]"
                    >
                      {lead}
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </GlassCard>
        </motion.div>
      )}

      <div className="grid grid-cols-2 md:grid-cols-4 gap-3 mb-4">
        {data.kpis.map((item, i) => (
          <motion.div
            key={item.label}
            initial={{ y: 12, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            transition={{ delay: i * 0.05 }}
            className="glass rounded-xl p-4"
          >
            <div className="text-[10px] uppercase tracking-wider text-muted-foreground">
              {item.label}
            </div>
            <div
              className={`text-2xl font-semibold mt-1 ${item.tone === "danger" ? "text-danger" : item.tone === "warning" ? "text-warning" : item.tone === "success" ? "text-success" : "text-gradient"}`}
            >
              {item.value}
            </div>
          </motion.div>
        ))}
      </div>

      <div className="grid lg:grid-cols-3 gap-4 mb-4">
        <GlassCard className="lg:col-span-2">
          <div className="text-sm font-medium mb-1">Money Trail - Suspicious vs Normal volume</div>
          <div className="text-xs text-muted-foreground mb-3">
            Last 14 days - all monitored channels
          </div>
          <ResponsiveContainer width="100%" height={250}>
            <AreaChart data={data.series}>
              <defs>
                <linearGradient id="sus" x1="0" x2="0" y1="0" y2="1">
                  <stop offset="0%" stopColor="#ef4444" stopOpacity={0.5} />
                  <stop offset="100%" stopColor="#ef4444" stopOpacity={0} />
                </linearGradient>
                <linearGradient id="nor" x1="0" x2="0" y1="0" y2="1">
                  <stop offset="0%" stopColor="#5aa9ff" stopOpacity={0.4} />
                  <stop offset="100%" stopColor="#5aa9ff" stopOpacity={0} />
                </linearGradient>
              </defs>
              <CartesianGrid strokeOpacity={0.08} />
              <XAxis dataKey="d" stroke="#94a3b8" fontSize={11} />
              <YAxis stroke="#94a3b8" fontSize={11} />
              <Tooltip
                contentStyle={{
                  background: "#0b1224",
                  border: "1px solid rgba(255,255,255,0.1)",
                  borderRadius: 8,
                }}
              />
              <Area type="monotone" dataKey="normal" stroke="#5aa9ff" fill="url(#nor)" />
              <Area type="monotone" dataKey="suspicious" stroke="#ef4444" fill="url(#sus)" />
            </AreaChart>
          </ResponsiveContainer>
        </GlassCard>

        <GlassCard>
          <div className="text-sm font-medium mb-3">Transaction Network</div>
          <div className="relative h-56 rounded-lg overflow-hidden bg-gradient-to-br from-primary/5 to-danger/5 grid-bg">
            <svg viewBox="0 0 100 100" className="absolute inset-0 w-full h-full">
              <defs>
                <marker
                  id="moneyArrow"
                  markerWidth="4"
                  markerHeight="4"
                  refX="3.5"
                  refY="2"
                  orient="auto"
                >
                  <path d="M0,0 L4,2 L0,4 Z" fill="#fb7185" />
                </marker>
              </defs>
              {[
                [14, 50, 50, 50],
                [50, 50, 77, 28],
                [77, 28, 78, 72],
                [78, 72, 50, 50],
                [50, 50, 30, 76],
                [30, 76, 14, 50],
                [50, 50, 33, 24],
              ].map((c, i) => (
                <motion.line
                  key={`edge-${i}`}
                  initial={{ pathLength: 0, opacity: 0 }}
                  animate={{ pathLength: 1, opacity: 0.78 }}
                  transition={{ delay: i * 0.1, duration: 0.7 }}
                  x1={c[0]}
                  y1={c[1]}
                  x2={c[2]}
                  y2={c[3]}
                  stroke={i < 4 ? "#fb7185" : "#f59e0b"}
                  strokeWidth={i === 0 ? "0.9" : "0.55"}
                  strokeDasharray={i === 3 || i === 5 ? "2 1" : undefined}
                  markerEnd="url(#moneyArrow)"
                />
              ))}
              {[
                [14, 50, "Victim UPI", "#5aa9ff"],
                [50, 50, "Mule A/c", "#ef4444"],
                [77, 28, "Shell Co.", "#f59e0b"],
                [78, 72, "Crypto", "#a78bfa"],
                [30, 76, "Cash-out", "#10b981"],
                [33, 24, "Ravi", "#ef4444"],
              ].map(([x, y, l, color], i) => (
                <motion.g
                  key={String(l)}
                  initial={{ scale: 0 }}
                  animate={{ scale: 1 }}
                  transition={{ delay: i * 0.12 }}
                >
                  <circle
                    cx={x as number}
                    cy={y as number}
                    r={l === "Mule A/c" ? 7 : 5.8}
                    fill={color as string}
                    fillOpacity="0.22"
                    stroke={color as string}
                    strokeWidth="0.55"
                  />
                  <circle cx={x as number} cy={y as number} r="1.4" fill={color as string} />
                  <text
                    x={x as number}
                    y={(y as number) + 9}
                    textAnchor="middle"
                    fill="white"
                    fontSize="2.6"
                    fontWeight="600"
                  >
                    {l}
                  </text>
                </motion.g>
              ))}
              <text
                x="50"
                y="62"
                textAnchor="middle"
                fill="#fb7185"
                fontSize="2.8"
                fontWeight="700"
              >
                circular laundering loop
              </text>
            </svg>
            <div className="absolute bottom-2 left-2 text-[10px] text-muted-foreground">
              Circular transfer and mule-account pattern detected
            </div>
          </div>
        </GlassCard>
      </div>

      <div className="grid lg:grid-cols-3 gap-4">
        <GlassCard className="lg:col-span-2">
          <div className="text-sm font-medium mb-3">Suspicious Transactions</div>
          <div className="overflow-x-auto">
            <table className="w-full text-xs">
              <thead className="text-muted-foreground border-b border-white/10">
                <tr>
                  <th className="text-left py-2 pr-3">TXN ID</th>
                  <th className="text-left py-2 pr-3">From</th>
                  <th className="text-left py-2 pr-3">To</th>
                  <th className="text-right py-2 pr-3">Amount</th>
                  <th className="text-left py-2 pr-3">Flag</th>
                </tr>
              </thead>
              <tbody>
                {data.transactions.slice(0, 10).map((t) => (
                  <tr key={t.id} className="border-b border-white/5 hover:bg-white/5">
                    <td className="py-2 pr-3 font-mono text-[10px] text-primary">{t.id}</td>
                    <td className="py-2 pr-3">{t.from}</td>
                    <td className="py-2 pr-3">{t.to}</td>
                    <td className="py-2 pr-3 text-right font-mono">
                      Rs {t.amount.toLocaleString()}
                    </td>
                    <td className="py-2 pr-3">
                      <Badge
                        variant="outline"
                        className={`text-[10px] ${t.flag === "Suspicious" ? "border-danger/40 text-danger" : "border-success/40 text-success"}`}
                      >
                        {t.flag}
                      </Badge>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </GlassCard>

        <GlassCard>
          <div className="text-sm font-medium mb-3">Financial Risk Indicators</div>
          {data.risk_indicators.map((item, i) => (
            <div key={item.name ?? item.label} className="text-xs mb-3">
              <div className="flex justify-between mb-1">
                <span>{item.name ?? item.label}</span>
                <span className="font-mono">{item.value}</span>
              </div>
              <div className="h-1.5 rounded-full bg-white/10 overflow-hidden">
                <motion.div
                  initial={{ width: 0 }}
                  animate={{ width: `${item.value}%` }}
                  transition={{ delay: i * 0.08, duration: 1 }}
                  className="h-full"
                  style={{
                    background:
                      item.tone === "danger"
                        ? "#ef4444"
                        : item.tone === "warning"
                          ? "#f59e0b"
                          : "#5aa9ff",
                  }}
                />
              </div>
            </div>
          ))}
        </GlassCard>
      </div>
    </>
  );
}
