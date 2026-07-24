import { createFileRoute } from "@tanstack/react-router";
import { AppShell, PageHeader, GlassCard } from "@/components/AppShell";
import { motion } from "framer-motion";
import { useEffect, useMemo, useState } from "react";
import { timelineEvents, firs } from "@/lib/mock";
import { OFFENDERS, INVESTIGATION_TIMELINE, EVIDENCE_RECORDS, FINANCIAL_TRANSACTIONS } from "@/lib/mock-datasets";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Play,
  FileText,
  Sparkles,
  CheckCircle2,
  Circle,
  Brain,
  AlertCircle,
  ArrowRight,
  Target,
} from "lucide-react";
import { useCrimeSphereQuery } from "@/lib/crimesphere-api";
import { cn } from "@/lib/utils";

export const Route = createFileRoute("/investigator")({
  head: () => ({ meta: [{ title: "Investigator Decision Support" }] }),
  component: () => (
    <AppShell>
      <Inv />
    </AppShell>
  ),
});

const FALLBACK_CASE = {
  case: {
    id: "FIR/2025/BLR/0421",
    title: "Burglary at Indiranagar residence",
    dist: "Bengaluru Urban",
  },
  summary:
    "On the night of 2025-06-08, an unidentified suspect entered a 3rd-floor residence at Indiranagar, 12th Main via balcony scaling. Forensic evidence links the case to a known repeat offender cluster.",
  confidence: 92,
  timeline: {
    events: timelineEvents.map((event) => ({ time: event.t, event: event.title })),
  },
  leads: [
    { title: "Pull CCTV IND-22 (02:00–04:00)", priority: "high" },
    { title: "Subpoena IMEI 8657…9821 tower logs", priority: "high" },
    { title: "Interview HSR PS informant 'Anna'", priority: "medium" },
    { title: "Cross-check with FIR/2025/BLR/0312", priority: "medium" },
    { title: "Add OFF-1042 to LOC at airports", priority: "low" },
  ],
  evidence_overview: {
    fingerprints: "3 lifts",
    cctv_clips: "4 cams",
    witness_statements: "2",
    forensic_samples: "5",
    digital_evidence: "IMEI + UPI",
    photographs: "27",
  },
  similar_cases: firs.slice(0, 4).map((fir) => ({ ...fir, match: 87 })),
  copilot: {
    suspectProfile: {
      name: "Ravi Kumar (OFF-1042)",
      riskScore: 92,
      history: "12 prior burglaries, 4 convictions",
      associations: ["Imran M.", "Manjunath G."],
    },
    riskAssessment: {
      score: 87,
      factors: [
        "Repeat offender history (12 cases)",
        "Technical skill (balcony scaling)",
        "Gang association detected",
      ],
    },
    financialLinks: [
      { account: "HDFC ****4421", flag: "Frequent cash withdrawals" },
      { account: "+91 98456-12047", flag: "Suspicious UPI transfers" },
    ],
    recommendations: [
      {
        action: "Arrest warrant + surveillance",
        priority: "critical",
        confidence: 94,
        reason: "Strong forensic match + behavioral pattern",
      },
      {
        action: "Interview known associates",
        priority: "high",
        confidence: 88,
        reason: "Gang network involvement suspected",
      },
      {
        action: "Analyze financial transactions",
        priority: "high",
        confidence: 82,
        reason: "Mule account activity detected post-theft",
      },
    ],
    copilotConfidence: 89,
    copilotReasoning:
      "Forensic evidence (fingerprints, CCTV footprint) combined with repeat offender profile and network associations create 89% confidence in suspect identification. Recommend immediate surveillance escalation.",
  },
};

function Inv() {
  const [playback, setPlayback] = useState(false);
  const [playbackIndex, setPlaybackIndex] = useState(0);
  const { data } = useCrimeSphereQuery(["case-workspace"], "/cases/workspace", FALLBACK_CASE);

  const events = useMemo(() => data.timeline.events, [data.timeline.events]);

  useEffect(() => {
    if (!playback) return;
    const id = window.setInterval(() => {
      setPlaybackIndex((value) => {
        const next = value + 1;
        if (next >= events.length) {
          setPlayback(false);
          return events.length - 1;
        }
        return next;
      });
    }, 900);
    return () => window.clearInterval(id);
  }, [events.length, playback]);

  return (
    <>
      <PageHeader
        title="Investigator Decision Support"
        subtitle={`AI-curated case workspace · ${data.case.id} — ${data.case.title}`}
        actions={
          <Button
            size="sm"
            onClick={() => {
              setPlaybackIndex(0);
              setPlayback((value) => !value);
            }}
            className="bg-primary text-primary-foreground hover:bg-primary/90"
          >
            <Play className="w-3.5 h-3.5 mr-1.5" /> {playback ? "Pause playback" : "Playback case"}
          </Button>
        }
      />

      <div className="grid lg:grid-cols-4 gap-4 mb-4">
        <GlassCard className="lg:col-span-2">
          <div className="flex items-center gap-2 mb-3">
            <Sparkles className="w-4 h-4 text-primary" />
            <div className="text-sm font-medium">AI Case Summary</div>
            <Badge variant="outline" className="text-[10px] border-primary/40 text-primary ml-auto">
              {data.confidence}% confidence
            </Badge>
          </div>
          <p className="text-sm leading-relaxed text-muted-foreground">{data.summary}</p>
        </GlassCard>

        <GlassCard>
          <div className="text-sm font-medium mb-3">Progress Tracker</div>
          {[
            ["FIR registered", true],
            ["Forensics collected", true],
            ["Suspect identified", true],
            ["Surveillance authorized", true],
            ["Suspect detained", false],
            ["Chargesheet filed", false],
          ].map(([k, done], i) => (
            <motion.div
              key={k as string}
              initial={{ x: 8, opacity: 0 }}
              animate={{ x: 0, opacity: 1 }}
              transition={{ delay: i * 0.07 }}
              className="flex items-center gap-2 py-1.5 text-xs"
            >
              {done ? (
                <CheckCircle2 className="w-4 h-4 text-success" />
              ) : (
                <Circle className="w-4 h-4 text-muted-foreground" />
              )}
              <span className={done ? "" : "text-muted-foreground"}>{k}</span>
            </motion.div>
          ))}
          <div className="mt-4 h-1.5 rounded-full bg-white/10 overflow-hidden">
            <motion.div
              initial={{ width: 0 }}
              animate={{ width: "66%" }}
              transition={{ duration: 1.4 }}
              className="h-full bg-gradient-to-r from-primary to-success"
            />
          </div>
          <div className="text-[10px] text-muted-foreground mt-1 text-right font-mono">
            4 / 6 completed · 66%
          </div>
        </GlassCard>

        {/* Detective Copilot Panel */}
        <motion.div
          initial={{ opacity: 0, x: 20 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ delay: 0.3 }}
          className="lg:col-span-1"
        >
          <GlassCard className="h-full">
            <div className="flex items-center gap-2 mb-3 pb-3 border-b border-white/10">
              <Brain className="w-4 h-4 text-primary" />
              <div className="text-sm font-medium">🔍 Detective Copilot</div>
            </div>

            {/* Copilot Confidence */}
            <div className="mb-3.5">
              <div className="flex items-center justify-between mb-2">
                <div className="text-[10px] uppercase text-muted-foreground font-medium">
                  AI Confidence
                </div>
                <span className="text-xs font-bold text-primary">
                  {data.copilot.copilotConfidence}%
                </span>
              </div>
              <div className="h-1.5 rounded-full bg-white/10 overflow-hidden">
                <motion.div
                  initial={{ width: 0 }}
                  animate={{ width: `${data.copilot.copilotConfidence}%` }}
                  transition={{ duration: 1 }}
                  className="h-full bg-gradient-to-r from-primary to-cyan-400"
                />
              </div>
            </div>

            {/* Suspect Profile */}
            <div className="mb-3.5 p-2.5 bg-white/5 rounded-md border border-white/10">
              <div className="text-[10px] uppercase text-muted-foreground mb-2 font-medium">
                Suspect Profile
              </div>
              <div className="text-xs font-semibold mb-1">{data.copilot.suspectProfile.name}</div>
              <div className="text-[10px] text-muted-foreground mb-2">
                {data.copilot.suspectProfile.history}
              </div>
              <div className="flex items-center gap-2">
                <span className="text-[9px] uppercase text-muted-foreground">Risk:</span>
                <span className="text-xs font-bold text-danger">
                  {data.copilot.suspectProfile.riskScore}/100
                </span>
              </div>
            </div>

            {/* Risk Assessment */}
            <div className="mb-3.5 p-2.5 bg-danger/10 rounded-md border border-danger/20">
              <div className="flex items-center gap-2 mb-2">
                <AlertCircle className="w-3.5 h-3.5 text-danger" />
                <div className="text-[10px] uppercase text-danger font-bold">
                  Risk Score: {data.copilot.riskAssessment.score}%
                </div>
              </div>
              <div className="space-y-1">
                {data.copilot.riskAssessment.factors.slice(0, 2).map((factor, i) => (
                  <div key={i} className="text-[9px] text-muted-foreground">
                    • {factor}
                  </div>
                ))}
              </div>
            </div>

            {/* Top Recommendation */}
            {data.copilot.recommendations[0] && (
              <div className="mb-3.5 p-2.5 bg-primary/10 rounded-md border border-primary/20">
                <div className="text-[10px] uppercase text-primary font-bold mb-2">Top Action</div>
                <div className="text-xs font-medium mb-1">
                  {data.copilot.recommendations[0].action}
                </div>
                <div className="text-[9px] text-muted-foreground mb-2">
                  {data.copilot.recommendations[0].reason}
                </div>
                <div className="flex items-center gap-2 text-[9px]">
                  <span className="font-mono text-primary">
                    {data.copilot.recommendations[0].confidence}%
                  </span>
                  <ArrowRight className="w-3 h-3 text-primary" />
                </div>
              </div>
            )}

            {/* Copilot Reasoning */}
            <div className="p-2.5 bg-blue/10 rounded-md border border-blue/20">
              <div className="text-[10px] uppercase text-blue font-bold mb-2">How AI Decided</div>
              <p className="text-[9px] text-muted-foreground leading-relaxed">
                {data.copilot.copilotReasoning}
              </p>
            </div>
          </GlassCard>
        </motion.div>
      </div>

      <div className="grid lg:grid-cols-3 gap-4 mb-4">
        <GlassCard className="lg:col-span-2">
          <div className="text-sm font-medium mb-3">Investigation Timeline</div>
          <div className="relative pl-6 space-y-3">
            <div className="absolute left-2 top-1 bottom-1 w-px bg-gradient-to-b from-primary via-primary/30 to-transparent" />
            {events.map((e: { time: string; event: string }, i: number) => (
              <motion.div
                key={i}
                initial={{ x: 10, opacity: 0 }}
                animate={{ x: 0, opacity: 1 }}
                transition={{ delay: i * 0.08 }}
                className="relative"
              >
                <span
                  className={`absolute -left-[18px] top-1 w-3 h-3 rounded-full border-2 ${i <= playbackIndex ? "bg-primary border-primary glow-primary" : "bg-background border-white/30"}`}
                />
                <div className="flex items-center gap-2">
                  <span className="text-[10px] font-mono text-muted-foreground">{e.time}</span>
                  <Badge variant="outline" className="text-[9px] uppercase">
                    {i === 2 ? "ai" : "ops"}
                  </Badge>
                </div>
                <div className="text-sm font-medium">{e.event}</div>
                <div className="text-xs text-muted-foreground">{data.case.dist}</div>
              </motion.div>
            ))}
          </div>
        </GlassCard>

        <GlassCard>
          <div className="text-sm font-medium mb-3">Recommended Leads</div>
          {data.leads.map((lead: { title: string; priority: string }, i: number) => (
            <motion.div
              key={lead.title}
              initial={{ y: 8, opacity: 0 }}
              animate={{ y: 0, opacity: 1 }}
              transition={{ delay: i * 0.08 }}
              className="flex items-center gap-2 p-2.5 rounded-md bg-white/5 mb-1.5 text-xs"
            >
              <span
                className={`w-1.5 h-1.5 rounded-full ${lead.priority === "high" ? "bg-danger" : lead.priority === "medium" ? "bg-warning" : "bg-primary"}`}
              />
              <span className="flex-1">{lead.title}</span>
            </motion.div>
          ))}
        </GlassCard>
      </div>

      <div className="grid lg:grid-cols-2 gap-4">
        <GlassCard>
          <div className="text-sm font-medium mb-3">Evidence Overview</div>
          <div className="grid grid-cols-2 gap-2">
            {Object.entries(data.evidence_overview).map(([key, value]) => (
              <div key={key} className="bg-white/5 rounded-md p-3">
                <div className="text-[10px] uppercase text-muted-foreground">
                  {key.replace(/_/g, " ")}
                </div>
                <div className="text-base font-semibold mt-1">{value}</div>
              </div>
            ))}
          </div>
        </GlassCard>

        <GlassCard>
          <div className="text-sm font-medium mb-3">Similar Cases</div>
          <div className="space-y-2">
            {data.similar_cases.map(
              (f: { id: string; title: string; dist: string; match: number }) => (
                <div
                  key={f.id}
                  className="flex items-start gap-2 p-2.5 rounded-md bg-white/5 hover:bg-white/10 transition-colors"
                >
                  <FileText className="w-4 h-4 text-primary mt-0.5" />
                  <div className="flex-1">
                    <div className="text-xs font-medium">{f.title}</div>
                    <div className="text-[10px] text-muted-foreground font-mono">
                      {f.id} · {f.dist}
                    </div>
                  </div>
                  <Badge variant="outline" className="text-[10px] border-primary/40 text-primary">
                    {f.match}% match
                  </Badge>
                </div>
              ),
            )}
          </div>
        </GlassCard>
      </div>
    </>
  );
}
