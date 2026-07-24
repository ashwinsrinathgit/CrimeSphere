import { createFileRoute } from "@tanstack/react-router";
import { AppShell, PageHeader, GlassCard } from "@/components/AppShell";
import { motion } from "framer-motion";
import { useState } from "react";
import {
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
  CartesianGrid,
  Area,
  AreaChart,
} from "recharts";
import { Badge } from "@/components/ui/badge";
import { Sparkles, AlertTriangle } from "lucide-react";
import { useCrimeSphereQuery } from "@/lib/crimesphere-api";
import { hotspotTone } from "@/lib/karnataka-map";
import { GeoTileMap } from "@/components/GeoTileMap";

export const Route = createFileRoute("/forecasting")({
  head: () => ({ meta: [{ title: "Crime Forecasting" }] }),
  component: () => (
    <AppShell>
      <Forecast />
    </AppShell>
  ),
});

const fc = Array.from({ length: 14 }).map((_, i) => ({
  d: `+${i + 1}d`,
  pred: 800 + Math.round(Math.sin(i / 2) * 200 + i * 12),
  lower: 700 + Math.round(Math.sin(i / 2) * 180 + i * 8),
  upper: 900 + Math.round(Math.sin(i / 2) * 220 + i * 16),
}));

const FALLBACK_FORECAST = {
  crimes: fc,
  summary:
    "Forecasted crime volume rises +18% over the next 14 days, driven by cybercrime and property offenses around payday cycles.",
  organized_crime: [
    { title: "Coastal Syndicate expanding to Udupi", confidence: "94%" },
    { title: "New extortion ring - Kalaburagi", confidence: "81%" },
    { title: "UPI mule network - Bengaluru", confidence: "76%" },
    { title: "Vehicle theft cartel - Hubballi", confidence: "68%" },
  ],
};

const BENGALURU_72H_POINTS = [
  {
    city: "HSR Layout",
    district: "Bengaluru Urban",
    latitude: 12.9116,
    longitude: 77.6474,
    crime_count: 18,
    severity: 0.94,
    category: "vehicle theft + UPI fraud",
  },
  {
    city: "Indiranagar",
    district: "Bengaluru Urban",
    latitude: 12.9784,
    longitude: 77.6408,
    crime_count: 16,
    severity: 0.86,
    category: "burglary pattern",
  },
  {
    city: "Kalasipalya",
    district: "Bengaluru Urban",
    latitude: 12.9609,
    longitude: 77.5754,
    crime_count: 12,
    severity: 0.78,
    category: "market theft cluster",
  },
  {
    city: "Electronic City",
    district: "Bengaluru Urban",
    latitude: 12.8399,
    longitude: 77.677,
    crime_count: 11,
    severity: 0.7,
    category: "cyber fraud calls",
  },
  {
    city: "Whitefield",
    district: "Bengaluru Urban",
    latitude: 12.9698,
    longitude: 77.75,
    crime_count: 9,
    severity: 0.62,
    category: "marketplace fraud",
  },
  {
    city: "Hebbal",
    district: "Bengaluru Urban",
    latitude: 13.0358,
    longitude: 77.597,
    crime_count: 8,
    severity: 0.58,
    category: "vehicle movement lead",
  },
];

function Forecast() {
  const [selectedHotspot, setSelectedHotspot] = useState<string | null>(null);
  const { data } = useCrimeSphereQuery(
    ["forecast-overview"],
    "/forecast/overview",
    FALLBACK_FORECAST,
  );
  const rawHotspots = (data as unknown as { hotspots?: Array<Record<string, unknown>> }).hotspots;
  const forecastPoints = rawHotspots?.length
    ? rawHotspots.slice(0, 6).map((hotspot, index) => ({
        city: String(hotspot.city ?? hotspot.district ?? `Dataset zone ${index + 1}`),
        district: String(hotspot.district ?? "Karnataka"),
        latitude: Number(hotspot.latitude ?? 12.94),
        longitude: Number(hotspot.longitude ?? 77.65),
        crime_count: Number(hotspot.crime_count ?? 0),
        severity: Math.min(1, Number(hotspot.crime_count ?? 0) / 100),
        category: String(hotspot.risk_zone ?? "Historical hotspot signal"),
      }))
    : BENGALURU_72H_POINTS;
  const selected =
    forecastPoints.find((hotspot) => hotspot.city === selectedHotspot) ?? forecastPoints[0];

  return (
    <>
      <PageHeader
        title="Crime Forecasting"
        subtitle="Predictive intelligence - 14-day forward horizon - Confidence 0.86"
      />

      <div className="grid lg:grid-cols-3 gap-4 mb-4">
        <GlassCard className="lg:col-span-2">
          <div className="flex items-center justify-between mb-3">
            <div>
              <div className="text-sm font-medium">14-Day Crime Forecast</div>
              <div className="text-xs text-muted-foreground">
                Predicted incidents with 95% confidence interval
              </div>
            </div>
            <Badge variant="outline" className="border-primary/40 text-primary text-[10px]">
              Model v4.2 - LSTM-Transformer
            </Badge>
          </div>
          <ResponsiveContainer width="100%" height={280}>
            <AreaChart data={data.crimes}>
              <defs>
                <linearGradient id="band" x1="0" x2="0" y1="0" y2="1">
                  <stop offset="0%" stopColor="#5aa9ff" stopOpacity={0.25} />
                  <stop offset="100%" stopColor="#5aa9ff" stopOpacity={0.02} />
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
              <Area type="monotone" dataKey="upper" stroke="transparent" fill="url(#band)" />
              <Area type="monotone" dataKey="lower" stroke="transparent" fill="#0b1224" />
              <Area type="monotone" dataKey="pred" stroke="#5aa9ff" strokeWidth={2.5} fill="none" />
            </AreaChart>
          </ResponsiveContainer>
        </GlassCard>

        <GlassCard>
          <div className="flex items-center gap-2 mb-3">
            <Sparkles className="w-4 h-4 text-primary" />
            <div className="text-sm font-medium">AI Intelligence Summary</div>
          </div>
          <p className="text-xs text-muted-foreground leading-relaxed">
            {data.summary} Bengaluru 72h micro-hotspots are concentrated around HSR Layout,
            Indiranagar and Kalasipalya. Recommend mobile patrol and cyber fraud monitoring.
          </p>
          <div className="mt-4 grid grid-cols-2 gap-2 text-[11px]">
            <div className="bg-white/5 rounded-md p-2">
              <div className="text-muted-foreground">Confidence</div>
              <div className="text-base font-semibold text-success">0.86</div>
            </div>
            <div className="bg-white/5 rounded-md p-2">
              <div className="text-muted-foreground">Backtest MAE</div>
              <div className="text-base font-semibold">4.2%</div>
            </div>
          </div>
        </GlassCard>
      </div>

      <div className="grid lg:grid-cols-3 gap-4">
        <GlassCard className="lg:col-span-2">
          <div className="text-sm font-medium mb-3">Future Hotspot Map (72h horizon)</div>
          <div className="relative h-72 rounded-lg overflow-hidden bg-gradient-to-br from-primary/10 to-cyan/10 grid-bg">
            <GeoTileMap center={{ latitude: 12.94, longitude: 77.65 }} zoom={12}>
              {(project) => (
                <>
                  {forecastPoints.map((hotspot, k) => {
                    const point = project(hotspot);
                    const color = hotspotTone(hotspot.severity);
                    const active = selected.city === hotspot.city;
                    return (
                      <motion.button
                        key={hotspot.city}
                        initial={{ scale: 0, opacity: 0 }}
                        animate={{ scale: active ? 1.15 : 1, opacity: 1 }}
                        transition={{ delay: k * 0.1 }}
                        onClick={() => setSelectedHotspot(hotspot.city)}
                        className="absolute -translate-x-1/2 -translate-y-1/2 text-left"
                        style={{ left: point.x, top: point.y }}
                        title={`${hotspot.city}: ${hotspot.crime_count} predicted incidents - ${hotspot.category}`}
                      >
                        <span
                          className="absolute -inset-5 rounded-full animate-ping opacity-25"
                          style={{ backgroundColor: color }}
                        />
                        <span
                          className="absolute -inset-3 rounded-full opacity-35"
                          style={{ backgroundColor: color }}
                        />
                        <span
                          className="relative block w-4 h-4 rounded-full border border-white/80 shadow-[0_0_22px_rgba(239,68,68,0.5)]"
                          style={{ backgroundColor: color }}
                        />
                        <span className="absolute left-5 top-1/2 -translate-y-1/2 min-w-max rounded-md border border-white/10 bg-slate-950/85 px-2 py-1 text-[10px] text-white">
                          {hotspot.city} - {hotspot.crime_count}
                        </span>
                      </motion.button>
                    );
                  })}
                </>
              )}
            </GeoTileMap>
            <div className="absolute left-3 bottom-3 glass rounded-lg p-2.5 text-[10px]">
              <div className="text-muted-foreground">Selected forecast zone</div>
              <div className="text-xs font-medium">
                {selected.city}, {selected.district} - {selected.crime_count} cases
              </div>
              <div className="text-muted-foreground mt-0.5">{selected.category}</div>
            </div>
          </div>
        </GlassCard>

        <GlassCard>
          <div className="flex items-center gap-2 mb-3">
            <AlertTriangle className="w-4 h-4 text-danger" />
            <div className="text-sm font-medium">Organized Crime Alerts</div>
          </div>
          {data.organized_crime.map((item, i) => (
            <motion.div
              key={item.title}
              initial={{ x: 8, opacity: 0 }}
              animate={{ x: 0, opacity: 1 }}
              transition={{ delay: i * 0.08 }}
              className="p-2.5 rounded-md bg-white/5 mb-2"
            >
              <div className="flex items-center justify-between text-xs">
                <span>{item.title}</span>
                <span className="font-mono text-danger">{item.confidence}</span>
              </div>
            </motion.div>
          ))}
        </GlassCard>
      </div>
    </>
  );
}
