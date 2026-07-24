import { createFileRoute } from "@tanstack/react-router";
import { AppShell, PageHeader, GlassCard } from "@/components/AppShell";
import { motion } from "framer-motion";
import { useEffect, useState } from "react";
import { offenders } from "@/lib/mock";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { Search, MapPin, Phone, Car, AlertTriangle } from "lucide-react";
import { cn } from "@/lib/utils";
import { useCrimeSphereQuery } from "@/lib/crimesphere-api";

export const Route = createFileRoute("/offenders")({
  head: () => ({ meta: [{ title: "Offender Profiling" }] }),
  component: () => (
    <AppShell>
      <Offenders />
    </AppShell>
  ),
});

const FALLBACK_OFFENDER_DETAIL = {
  ...offenders[0],
  risk_score: offenders[0].risk,
  history: [
    { time: "2025-06", label: "FIR/2025/BLR/0421 — Burglary", district: "Indiranagar" },
    { time: "2025-04", label: "FIR/2025/BLR/0312 — House break", district: "Whitefield" },
    { time: "2024-11", label: "FIR/2024/BLR/0918 — Theft", district: "HSR Layout" },
    { time: "2024-08", label: "FIR/2024/BLR/0712 — Robbery", district: "Koramangala" },
  ],
  movement: [
    { x: 20, y: 80, name: "Kalasipalya" },
    { x: 35, y: 60, name: "Majestic" },
    { x: 50, y: 55, name: "Indiranagar" },
    { x: 68, y: 42, name: "HSR" },
    { x: 80, y: 30, name: "Whitefield" },
  ],
  associates: offenders.slice(1, 7).map((offender) => ({ id: offender.id, name: offender.name })),
  behavioral_metrics: [
    { name: "Aggression", value: 72 },
    { name: "Premeditation", value: 84 },
    { name: "Tech Sophistication", value: 56 },
    { name: "Recidivism Likelihood", value: 91 },
    { name: "Network Centrality", value: 78 },
  ],
};

const FALLBACK_LOCATIONS = [
  ["Kalasipalya", "Majestic", "Indiranagar", "HSR Layout", "Whitefield"],
  ["Hubballi Central", "Dharwad", "Gokul Road", "Vidyanagar", "Keshwapur"],
  ["Hampankatta", "Kadri", "Kankanady", "Bejai", "Surathkal"],
  ["Mysuru Junction", "Nazarbad", "Vijayanagar", "Kuvempunagar", "Hebbal"],
  ["Tumakuru Town", "Sira Road", "Gubbi", "Batawadi", "Kunigal Road"],
  ["Shivajinagar", "Yeshwantpur", "Malleshwaram", "Rajajinagar", "Jayanagar"],
];

const FALLBACK_CRIMES = [
  ["Burglary", "House break", "Theft", "Robbery"],
  ["Vehicle theft", "Chain snatching", "Theft", "House break"],
  ["Coastal smuggling", "Theft", "Extortion", "Assault"],
  ["Fraud", "Theft", "House break", "Forgery"],
  ["Robbery", "Extortion", "Theft", "Assault"],
  ["Cyber fraud", "Identity theft", "UPI fraud", "Cheating"],
];

function buildFallbackOffenderDetail(offenderId: string) {
  const baseOffender = offenders.find((offender) => offender.id === offenderId) ?? {
    ...offenders[0],
    id: offenderId,
    name: `Generated profile ${offenderId}`,
    district: "Bengaluru Urban",
    risk: 62,
    cases: 5,
    status: "Review",
    aliases: [],
    gang: "-",
  };
  const offenderIndex = Math.max(0, offenders.findIndex((offender) => offender.id === offenderId));
  const locations = FALLBACK_LOCATIONS[offenderIndex % FALLBACK_LOCATIONS.length];
  const crimes = FALLBACK_CRIMES[offenderIndex % FALLBACK_CRIMES.length];

  return {
    ...baseOffender,
    risk_score: baseOffender.risk,
    history: crimes.map((crime, crimeIndex) => ({
      time: `${2025 - Math.floor(crimeIndex / 2)}-${String(6 - crimeIndex).padStart(2, "0")}`,
      label: `FIR/${2025 - Math.floor(crimeIndex / 2)}/KAR/${String(421 - offenderIndex * 17 - crimeIndex).padStart(4, "0")} - ${crime}`,
      district: locations[crimeIndex],
    })),
    movement: locations.map((location, locationIndex) => ({
      x: 20 + locationIndex * 15,
      y: 80 - locationIndex * 12,
      name: location,
    })),
    associates: offenders
      .filter((offender) => offender.id !== offenderId)
      .slice(offenderIndex % 3, (offenderIndex % 3) + 5)
      .map((offender) => ({ id: offender.id, name: offender.name })),
    behavioral_metrics: [
      { name: "Aggression", value: Math.min(95, 42 + offenderIndex * 6) },
      { name: "Premeditation", value: Math.min(95, 58 + offenderIndex * 5) },
      { name: "Tech Sophistication", value: Math.min(95, 48 + offenderIndex * 7) },
      { name: "Recidivism Likelihood", value: Math.min(99, baseOffender.risk + 4) },
      { name: "Network Centrality", value: Math.min(95, 46 + offenderIndex * 6) },
    ],
  };
}

function Offenders() {
  const { data: offenderList } = useCrimeSphereQuery(["offenders-list"], "/offenders", offenders);
  const [selId, setSelId] = useState(offenders[0]?.id ?? "");
  const [q, setQ] = useState("");
  const availableOffenders = [
    ...offenders,
    ...offenderList.filter((apiOffender) => !offenders.some((offender) => offender.id === apiOffender.id)),
  ];
  const list = availableOffenders.filter(
    (o) =>
      o.name.toLowerCase().includes(q.toLowerCase()) ||
      o.id.toLowerCase().includes(q.toLowerCase()),
  );
  const fallbackDetail = buildFallbackOffenderDetail(selId);
  const { data: selectedDetail } = useCrimeSphereQuery(
    ["offender-detail", selId],
    `/offenders/${selId}`,
    fallbackDetail,
  );
  const sel = selectedDetail?.name === "No matching aggregate" ? fallbackDetail : selectedDetail;

  useEffect(() => {
    if (!list.length) return;
    if (!list.some((offender) => offender.id === selId)) {
      setSelId(list[0].id);
    }
  }, [list, selId]);

  return (
    <>
      <PageHeader
        title="Offender Profiling"
        subtitle="360° intelligence dossier — risk, history, associates and movement."
      />

      <div className="grid lg:grid-cols-[320px_1fr] gap-4">
        <GlassCard className="h-fit">
          <div className="relative mb-3">
            <Search className="absolute left-2.5 top-1/2 -translate-y-1/2 w-3.5 h-3.5 text-muted-foreground" />
            <Input
              value={q}
              onChange={(e) => setQ(e.target.value)}
              placeholder="Search offender / ID…"
              className="pl-8 bg-white/5 border-white/10 h-9"
            />
          </div>
          <div className="space-y-1 max-h-[560px] overflow-y-auto">
            {list.map((o) => (
              <button
                key={o.id}
                onClick={() => setSelId(o.id)}
                className={cn(
                  "w-full text-left p-2.5 rounded-lg transition-colors",
                  selId === o.id
                    ? "bg-primary/15 border border-primary/40"
                    : "hover:bg-white/5 border border-transparent",
                )}
              >
                <div className="flex items-center justify-between">
                  <span className="text-xs font-medium">{o.name}</span>
                  <span
                    className={cn(
                      "text-[10px] font-mono",
                      o.risk > 80 ? "text-danger" : o.risk > 60 ? "text-warning" : "text-primary",
                    )}
                  >
                    {o.risk}
                  </span>
                </div>
                <div className="text-[10px] text-muted-foreground mt-0.5">
                  {o.id} · {o.district} · {o.cases} cases
                </div>
              </button>
            ))}
            {!list.length && (
              <div className="px-2.5 py-4 text-xs text-muted-foreground">
                No matching aggregate record found.
              </div>
            )}
          </div>
        </GlassCard>

        <div className="space-y-4">
          {/* Header card */}
          <GlassCard>
            <div className="flex flex-wrap items-start gap-4">
              <div className="w-20 h-20 rounded-xl bg-gradient-to-br from-primary/30 to-cyan/20 grid place-items-center text-2xl font-semibold text-gradient">
                {sel.name
                  .split(" ")
                  .map((p) => p[0])
                  .slice(0, 2)
                  .join("")}
              </div>
              <div className="flex-1 min-w-0">
                <div className="flex items-center gap-2 flex-wrap">
                  <h2 className="text-xl font-semibold">{sel.name}</h2>
                  <Badge variant="outline" className="text-[10px] border-danger/40 text-danger">
                    {sel.status}
                  </Badge>
                </div>
                <div className="text-xs text-muted-foreground mt-1">
                  {sel.id} · Age {sel.age} · {sel.district}
                </div>
                <div className="flex flex-wrap gap-2 mt-2">
                  {(sel.aliases ?? []).map((a: string) => (
                    <Badge key={a} variant="outline" className="text-[10px]">
                      aka {a}
                    </Badge>
                  ))}
                  {sel.gang !== "—" && (
                    <Badge variant="outline" className="text-[10px] border-primary/40 text-primary">
                      {sel.gang}
                    </Badge>
                  )}
                </div>
              </div>
              <div className="w-44">
                <Gauge value={sel.risk_score ?? sel.risk} />
              </div>
            </div>
          </GlassCard>

          <div className="grid lg:grid-cols-2 gap-4">
            <GlassCard>
              <div className="text-sm font-medium mb-3">Criminal History Timeline</div>
              <div className="relative pl-5 space-y-3">
                <div className="absolute left-1.5 top-1 bottom-1 w-px bg-white/15" />
                {sel.history.map(
                  (item: { time: string; label: string; district: string }, i: number) => (
                    <motion.div
                      key={`${item.time}-${item.label}`}
                      initial={{ x: 10, opacity: 0 }}
                      animate={{ x: 0, opacity: 1 }}
                      transition={{ delay: i * 0.08 }}
                      className="relative"
                    >
                      <span className="absolute -left-[14px] top-1.5 w-2 h-2 rounded-full bg-primary glow-primary" />
                      <div className="text-[10px] text-muted-foreground font-mono">{item.time}</div>
                      <div className="text-xs font-medium">{item.label}</div>
                      <div className="text-[11px] text-muted-foreground">{item.district}</div>
                    </motion.div>
                  ),
                )}
              </div>
            </GlassCard>

            <GlassCard>
              <div className="text-sm font-medium mb-3">Behavioral Profile</div>
              {sel.behavioral_metrics.map((metric: { name: string; value: number }, i: number) => (
                <div key={metric.name} className="text-xs mb-3">
                  <div className="flex justify-between mb-1">
                    <span>{metric.name}</span>
                    <span className="text-muted-foreground font-mono">{metric.value}</span>
                  </div>
                  <div className="h-1.5 rounded-full bg-white/10 overflow-hidden">
                    <motion.div
                      initial={{ width: 0 }}
                      animate={{ width: `${metric.value}%` }}
                      transition={{ delay: i * 0.08, duration: 1 }}
                      className="h-full bg-gradient-to-r from-primary to-warning"
                    />
                  </div>
                </div>
              ))}
            </GlassCard>
          </div>

          <div className="grid lg:grid-cols-2 gap-4">
            <GlassCard>
              <div className="text-sm font-medium mb-3">Movement Map (last 30 days)</div>
              <div className="relative h-56 rounded-lg overflow-hidden grid-bg bg-gradient-to-br from-primary/10 to-cyan/10">
                <svg viewBox="0 0 100 100" className="absolute inset-0 w-full h-full">
                  <path
                    d="M20,80 Q30,50 50,55 T80,30"
                    fill="none"
                    stroke="#5aa9ff"
                    strokeWidth="0.5"
                    strokeDasharray="2 2"
                  />
                  {sel.movement.map((point: { x: number; y: number; name: string }, i: number) => (
                    <motion.g
                      key={i}
                      initial={{ scale: 0 }}
                      animate={{ scale: 1 }}
                      transition={{ delay: i * 0.15 }}
                    >
                      <circle cx={point.x} cy={point.y} r="1.5" fill="#5aa9ff" />
                      <circle
                        cx={point.x}
                        cy={point.y}
                        r="3"
                        fill="none"
                        stroke="#5aa9ff"
                        strokeOpacity="0.5"
                      />
                      <text x={point.x + 3} y={point.y + 1} fill="white" fontSize="2" opacity="0.7">
                        {point.name}
                      </text>
                    </motion.g>
                  ))}
                </svg>
              </div>
            </GlassCard>

            <GlassCard>
              <div className="text-sm font-medium mb-3">Associate Network</div>
              <div className="grid grid-cols-3 gap-2">
                {sel.associates.map((associate: { id: string; name: string }) => (
                  <button
                    key={associate.id}
                    type="button"
                    onClick={() => setSelId(associate.id)}
                    className="text-center p-2 rounded-lg bg-white/5 hover:bg-primary/10 transition-colors"
                  >
                    <div className="w-10 h-10 mx-auto rounded-full bg-primary/20 grid place-items-center text-xs font-semibold mb-1">
                      {associate.name
                        .split(" ")
                        .map((p) => p[0])
                        .slice(0, 2)
                        .join("")}
                    </div>
                    <div className="text-[10px] truncate">{associate.name.split(" ")[0]}</div>
                    <div className="text-[9px] text-muted-foreground">{associate.id}</div>
                  </button>
                ))}
              </div>
            </GlassCard>
          </div>
        </div>
      </div>
    </>
  );
}

function Gauge({ value }: { value: number }) {
  const angle = (value / 100) * 180;
  const color = value > 80 ? "#ef4444" : value > 60 ? "#f59e0b" : "#5aa9ff";
  return (
    <div className="relative">
      <svg viewBox="0 0 100 60" className="w-full">
        <path
          d="M10,55 A40,40 0 0 1 90,55"
          fill="none"
          stroke="rgba(255,255,255,0.1)"
          strokeWidth="8"
          strokeLinecap="round"
        />
        <motion.path
          d="M10,55 A40,40 0 0 1 90,55"
          fill="none"
          stroke={color}
          strokeWidth="8"
          strokeLinecap="round"
          strokeDasharray="126"
          initial={{ strokeDashoffset: 126 }}
          animate={{ strokeDashoffset: 126 - (126 * angle) / 180 }}
          transition={{ duration: 1.3 }}
        />
      </svg>
      <div className="absolute inset-x-0 bottom-1 text-center">
        <div className="text-2xl font-semibold" style={{ color }}>
          {value}
        </div>
        <div className="text-[9px] uppercase text-muted-foreground tracking-widest">Risk score</div>
      </div>
    </div>
  );
}
