import { createFileRoute } from "@tanstack/react-router";
import { AppShell, PageHeader, GlassCard } from "@/components/AppShell";
import { motion } from "framer-motion";
import {
  BarChart,
  Bar,
  ResponsiveContainer,
  XAxis,
  YAxis,
  Tooltip,
  CartesianGrid,
  PieChart,
  Pie,
  Cell,
  RadarChart,
  Radar,
  PolarGrid,
  PolarAngleAxis,
  PolarRadiusAxis,
} from "recharts";
import { useCrimeSphereQuery } from "@/lib/crimesphere-api";

export const Route = createFileRoute("/sociological")({
  head: () => ({ meta: [{ title: "Sociological Insights" }] }),
  component: () => (
    <AppShell>
      <Soc />
    </AppShell>
  ),
});

const age = [
  { g: "<18", v: 84 },
  { g: "18–25", v: 412 },
  { g: "26–35", v: 528 },
  { g: "36–45", v: 314 },
  { g: "46–60", v: 192 },
  { g: "60+", v: 76 },
];
const gender = [
  { name: "Male", value: 78, color: "#5aa9ff" },
  { name: "Female", value: 19, color: "#a78bfa" },
  { name: "Other", value: 3, color: "#22d3ee" },
];
const edu = [
  { name: "None", v: 22 },
  { name: "Primary", v: 31 },
  { name: "Secondary", v: 28 },
  { name: "Graduate", v: 14 },
  { name: "PG+", v: 5 },
];
const income = [
  { name: "<₹2L", v: 38 },
  { name: "₹2–5L", v: 30 },
  { name: "₹5–10L", v: 18 },
  { name: "₹10L+", v: 14 },
];
const urban = [
  { dim: "Urban", v: 72 },
  { dim: "Semi-Urban", v: 54 },
  { dim: "Rural", v: 38 },
  { dim: "Industrial", v: 61 },
  { dim: "Coastal", v: 44 },
  { dim: "Border", v: 49 },
];
const migration = [
  { state: "TN", v: 142 },
  { state: "AP", v: 118 },
  { state: "KL", v: 87 },
  { state: "MH", v: 64 },
  { state: "Other", v: 49 },
];

const FALLBACK_SOCIOLOGY = {
  summary: { avg_age: 29.4, male_pct: 78, urban_pct: 72, migrant_pct: 23 },
  age,
  gender,
  education: edu,
  income,
  urbanization: urban,
  migration,
};

function Soc() {
  const { data } = useCrimeSphereQuery(
    ["sociology-overview"],
    "/sociology/overview",
    FALLBACK_SOCIOLOGY,
  );

  return (
    <>
      <PageHeader
        title="Sociological Insights"
        subtitle="Demographic & socio-economic patterns across crime incidents."
      />

      <div className="grid grid-cols-2 md:grid-cols-4 gap-3 mb-4">
        {[
          ["Avg Age", `${data.summary.avg_age} yrs`],
          ["Male Offenders", `${data.summary.male_pct}%`],
          ["Urban Cases", `${data.summary.urban_pct}%`],
          ["Migrant Linked", `${data.summary.migrant_pct}%`],
        ].map(([k, v], i) => (
          <motion.div
            key={k}
            initial={{ y: 12, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            transition={{ delay: i * 0.05 }}
            className="glass rounded-xl p-4"
          >
            <div className="text-[10px] uppercase tracking-wider text-muted-foreground">{k}</div>
            <div className="text-2xl font-semibold mt-1 text-gradient">{v}</div>
          </motion.div>
        ))}
      </div>

      <div className="grid lg:grid-cols-2 gap-4 mb-4">
        <GlassCard>
          <Title t="Age Distribution" s="Offenders by age bracket" />
          <ResponsiveContainer width="100%" height={240}>
            <BarChart data={data.age}>
              <CartesianGrid strokeOpacity={0.08} />
              <XAxis dataKey="g" stroke="#94a3b8" fontSize={11} />
              <YAxis stroke="#94a3b8" fontSize={11} />
              <Tooltip contentStyle={tt} />
              <Bar dataKey="v" fill="#5aa9ff" radius={[6, 6, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </GlassCard>

        <GlassCard>
          <Title t="Gender Analysis" s="Share of offender population" />
          <ResponsiveContainer width="100%" height={240}>
            <PieChart>
              <Pie data={data.gender} dataKey="value" innerRadius={50} outerRadius={90}>
                {data.gender.map((g) => (
                  <Cell key={g.name} fill={g.color} />
                ))}
              </Pie>
              <Tooltip contentStyle={tt} />
            </PieChart>
          </ResponsiveContainer>
          <div className="flex justify-center gap-4 text-xs">
            {data.gender.map((g) => (
              <div key={g.name} className="flex items-center gap-1.5 text-muted-foreground">
                <span className="w-2 h-2 rounded-sm" style={{ background: g.color }} />
                {g.name} · {g.value}%
              </div>
            ))}
          </div>
        </GlassCard>
      </div>

      <div className="grid lg:grid-cols-3 gap-4 mb-4">
        <GlassCard>
          <Title t="Education" s="% of offenders" />
          {data.education.map((e, i) => (
            <div key={e.name} className="text-xs mb-2">
              <div className="flex justify-between mb-1">
                <span>{e.name}</span>
                <span className="text-muted-foreground">{e.v}%</span>
              </div>
              <div className="h-1.5 rounded-full bg-white/10 overflow-hidden">
                <motion.div
                  initial={{ width: 0 }}
                  animate={{ width: `${e.v * 3}%` }}
                  transition={{ delay: i * 0.08 }}
                  className="h-full bg-gradient-to-r from-primary to-cyan"
                />
              </div>
            </div>
          ))}
        </GlassCard>
        <GlassCard>
          <Title t="Income Bracket" s="Household income distribution" />
          {data.income.map((e, i) => (
            <div key={e.name} className="text-xs mb-2">
              <div className="flex justify-between mb-1">
                <span>{e.name}</span>
                <span className="text-muted-foreground">{e.v}%</span>
              </div>
              <div className="h-1.5 rounded-full bg-white/10 overflow-hidden">
                <motion.div
                  initial={{ width: 0 }}
                  animate={{ width: `${e.v * 2.4}%` }}
                  transition={{ delay: i * 0.08 }}
                  className="h-full bg-gradient-to-r from-warning to-danger"
                />
              </div>
            </div>
          ))}
        </GlassCard>
        <GlassCard>
          <Title t="Urbanization Index" s="By region typology" />
          <ResponsiveContainer width="100%" height={220}>
            <RadarChart data={data.urbanization}>
              <PolarGrid strokeOpacity={0.15} />
              <PolarAngleAxis dataKey="dim" stroke="#94a3b8" fontSize={10} />
              <PolarRadiusAxis stroke="#94a3b8" fontSize={9} />
              <Radar dataKey="v" stroke="#22d3ee" fill="#22d3ee" fillOpacity={0.4} />
            </RadarChart>
          </ResponsiveContainer>
        </GlassCard>
      </div>

      <GlassCard>
        <Title t="Migration Analysis" s="Origin state of migrant-linked offenders" />
        <ResponsiveContainer width="100%" height={200}>
          <BarChart data={data.migration} layout="vertical">
            <CartesianGrid strokeOpacity={0.08} />
            <XAxis type="number" stroke="#94a3b8" fontSize={11} />
            <YAxis type="category" dataKey="state" stroke="#94a3b8" fontSize={11} />
            <Tooltip contentStyle={tt} />
            <Bar dataKey="v" fill="#a78bfa" radius={[0, 6, 6, 0]} />
          </BarChart>
        </ResponsiveContainer>
      </GlassCard>
    </>
  );
}

const tt = {
  background: "#0b1224",
  border: "1px solid rgba(255,255,255,0.1)",
  borderRadius: 8,
} as const;
function Title({ t, s }: { t: string; s: string }) {
  return (
    <div className="mb-3">
      <div className="text-sm font-medium">{t}</div>
      <div className="text-xs text-muted-foreground">{s}</div>
    </div>
  );
}
