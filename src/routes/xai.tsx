import { createFileRoute } from "@tanstack/react-router";
import { AppShell, PageHeader, GlassCard } from "@/components/AppShell";
import { motion } from "framer-motion";
import { BarChart, Bar, ResponsiveContainer, XAxis, YAxis, Tooltip, CartesianGrid } from "recharts";
import { Brain, ShieldCheck, FileSearch, ArrowRight } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { useCrimeSphereQuery } from "@/lib/crimesphere-api";

export const Route = createFileRoute("/xai")({
  head: () => ({ meta: [{ title: "Explainable AI" }] }),
  component: () => (
    <AppShell>
      <XAI />
    </AppShell>
  ),
});

const features = [
  { name: "Fingerprint match", value: 0.34 },
  { name: "CCTV face sim.", value: 0.22 },
  { name: "MO similarity", value: 0.18 },
  { name: "Geo proximity", value: 0.12 },
  { name: "IMEI co-location", value: 0.08 },
  { name: "UPI overlap", value: 0.06 },
];

const FALLBACK_XAI = {
  features,
  transparency: [
    { label: "Data lineage verified", status: "PASS" },
    { label: "Bias audit (gender)", status: "PASS" },
    { label: "Bias audit (district)", status: "REVIEW" },
    { label: "Counterfactual stable", status: "PASS" },
    { label: "Human-in-loop sign-off", status: "PENDING" },
  ],
  evidence_trail: [
    { title: "Raw input", detail: "FIR narrative + CCTV clips + fingerprint lifts" },
    { title: "Preprocessing", detail: "Face encodings, MO vector, geo-hash, text embeddings" },
    { title: "Feature store", detail: "Cross-joined with statewide historical FIR corpus" },
    { title: "Model inference", detail: "Ensemble scoring with graph + structured signals" },
    { title: "Post-processing", detail: "Calibrated probabilities and confidence gating" },
    { title: "Decision", detail: "Top suspect selected with evidence-backed ranking" },
  ],
  cards: [
    {
      title: "WHY this suspect?",
      detail: "Fingerprint match + CCTV similarity + same MO pattern across prior cases.",
    },
    {
      title: "WHY this probability?",
      detail: "Strong biometric evidence raised the calibrated score significantly.",
    },
    {
      title: "WHAT-IF fingerprint absent?",
      detail: "Probability falls materially and shifts reliance to CCTV and movement evidence.",
    },
    {
      title: "Alternative hypothesis?",
      detail: "Second-ranked suspect lacks biometric support and has weaker network overlap.",
    },
  ],
};

function XAI() {
  const { data } = useCrimeSphereQuery(["xai-overview"], "/xai/overview", FALLBACK_XAI);

  return (
    <>
      <PageHeader
        title="Explainable AI"
        subtitle="Every prediction is auditable · feature attribution, evidence trail, transparency."
      />

      <div className="grid lg:grid-cols-3 gap-4 mb-4">
        <GlassCard className="lg:col-span-2">
          <div className="flex items-center justify-between mb-3">
            <div className="flex items-center gap-2">
              <Brain className="w-4 h-4 text-primary" />
              <div className="text-sm font-medium">Prediction · OFF-1042 ↔ FIR/2025/BLR/0421</div>
            </div>
            <Badge variant="outline" className="border-success/40 text-success text-[10px]">
              92% match · auditable
            </Badge>
          </div>
          <p className="text-xs text-muted-foreground mb-4">
            Model linked offender Ravi Kumar S. to the Indiranagar burglary primarily based on
            biometric & CCTV evidence. Top contributing factors shown below — sum to 100% of model
            attribution.
          </p>
          <ResponsiveContainer width="100%" height={260}>
            <BarChart data={data.features} layout="vertical">
              <CartesianGrid strokeOpacity={0.08} />
              <XAxis type="number" stroke="#94a3b8" fontSize={11} />
              <YAxis type="category" dataKey="name" stroke="#94a3b8" fontSize={11} width={130} />
              <Tooltip
                contentStyle={{
                  background: "#0b1224",
                  border: "1px solid rgba(255,255,255,0.1)",
                  borderRadius: 8,
                }}
              />
              <Bar dataKey="value" fill="#5aa9ff" radius={[0, 6, 6, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </GlassCard>

        <GlassCard>
          <div className="flex items-center gap-2 mb-3">
            <ShieldCheck className="w-4 h-4 text-success" />
            <div className="text-sm font-medium">Transparency Indicators</div>
          </div>
          {data.transparency.map((item, i) => (
            <motion.div
              key={item.label}
              initial={{ x: 8, opacity: 0 }}
              animate={{ x: 0, opacity: 1 }}
              transition={{ delay: i * 0.07 }}
              className="flex items-center justify-between py-2 text-xs border-b border-white/5 last:border-0"
            >
              <span>{item.label}</span>
              <Badge
                variant="outline"
                className={`text-[10px] ${item.status === "PASS" ? "border-success/40 text-success" : item.status === "REVIEW" ? "border-warning/40 text-warning" : "border-primary/40 text-primary"}`}
              >
                {item.status}
              </Badge>
            </motion.div>
          ))}
        </GlassCard>
      </div>

      <div className="grid lg:grid-cols-2 gap-4">
        <GlassCard>
          <div className="flex items-center gap-2 mb-3">
            <FileSearch className="w-4 h-4 text-primary" />
            <div className="text-sm font-medium">Evidence Trail</div>
          </div>
          <ol className="relative pl-5 space-y-3 text-xs">
            <div className="absolute left-1.5 top-1 bottom-1 w-px bg-white/15" />
            {data.evidence_trail.map((item, i) => (
              <motion.li
                key={item.title}
                initial={{ x: 8, opacity: 0 }}
                animate={{ x: 0, opacity: 1 }}
                transition={{ delay: i * 0.07 }}
                className="relative"
              >
                <span className="absolute -left-[14px] top-1.5 w-2 h-2 rounded-full bg-primary" />
                <div className="font-medium">{item.title}</div>
                <div className="text-muted-foreground">{item.detail}</div>
              </motion.li>
            ))}
          </ol>
        </GlassCard>

        <GlassCard>
          <div className="text-sm font-medium mb-3">Prediction Explanation Cards</div>
          {data.cards.map((item, i) => (
            <motion.div
              key={item.title}
              initial={{ y: 8, opacity: 0 }}
              animate={{ y: 0, opacity: 1 }}
              transition={{ delay: i * 0.08 }}
              className="glass rounded-lg p-3 mb-2"
            >
              <div className="text-xs font-medium flex items-center gap-1.5">
                <ArrowRight className="w-3 h-3 text-primary" />
                {item.title}
              </div>
              <div className="text-[11px] text-muted-foreground mt-1">{item.detail}</div>
            </motion.div>
          ))}
        </GlassCard>
      </div>
    </>
  );
}
