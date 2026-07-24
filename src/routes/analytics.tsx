import { createFileRoute } from "@tanstack/react-router";
import { AppShell, PageHeader, GlassCard } from "@/components/AppShell";
import { motion } from "framer-motion";
import { useEffect, useRef, useState, type ReactNode } from "react";
import { crimeCategories, crimeTrend } from "@/lib/mock";
import {
  CartesianGrid,
  Line,
  LineChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { useCrimeSphereQuery } from "@/lib/crimesphere-api";
import { hotspotTone } from "@/lib/karnataka-map";

export const Route = createFileRoute("/analytics")({
  head: () => ({ meta: [{ title: "Crime Analytics" }] }),
  component: () => (
    <AppShell>
      <Analytics />
    </AppShell>
  ),
});

type CityMapKey = "bengaluru" | "belagavi" | "mysuru" | "mangaluru" | "kalaburagi" | "hubballi";
type GeoPoint = { latitude: number; longitude: number };

const FALLBACK_ANALYTICS = {
  crimeTrend,
  crimeCategories,
  hotspot_points: [
    {
      id: 1,
      city: "Bengaluru Urban",
      district: "Bengaluru Urban",
      latitude: 12.9716,
      longitude: 77.5946,
      crime_count: 312,
      i: 0.95,
      d: "Bengaluru Urban",
    },
    {
      id: 2,
      city: "Belagavi",
      district: "Belagavi",
      latitude: 15.8497,
      longitude: 74.4977,
      crime_count: 178,
      i: 0.78,
      d: "Belagavi",
    },
    {
      id: 3,
      city: "Mysuru",
      district: "Mysuru",
      latitude: 12.2958,
      longitude: 76.6394,
      crime_count: 122,
      i: 0.62,
      d: "Mysuru",
    },
    {
      id: 4,
      city: "Mangaluru",
      district: "Mangaluru",
      latitude: 12.9141,
      longitude: 74.856,
      crime_count: 94,
      i: 0.56,
      d: "Mangaluru",
    },
    {
      id: 5,
      city: "Kalaburagi",
      district: "Kalaburagi",
      latitude: 17.3297,
      longitude: 76.8343,
      crime_count: 88,
      i: 0.52,
      d: "Kalaburagi",
    },
    {
      id: 6,
      city: "Hubballi",
      district: "Hubballi",
      latitude: 15.3647,
      longitude: 75.124,
      crime_count: 84,
      i: 0.5,
      d: "Hubballi",
    },
  ],
  emerging_hotspots: [
    { name: "Indiranagar 100ft Road", change: 56 },
    { name: "Kalasipalya Market", change: 44 },
    { name: "Gokak town corridor", change: 38 },
    { name: "Belagavi city core", change: 31 },
  ],
  trend_signals: [
    { label: "Cybercrime", value: "+34% MoM", tone: "danger" },
    { label: "Vehicle theft", value: "-9% MoM", tone: "success" },
    { label: "UPI fraud", value: "+27% WoW", tone: "warning" },
    { label: "Burglary", value: "stable", tone: "primary" },
  ],
};

const CITY_VIEWS: Record<
  CityMapKey,
  {
    title: string;
    subtitle: string;
    center: GeoPoint;
    zoom: number;
    neighborhoods: Array<
      GeoPoint & { name: string; cases: number; severity: number; category: string }
    >;
  }
> = {
  bengaluru: {
    title: "Bengaluru Urban Detail",
    subtitle: "Real map tiles with markers placed from Bengaluru latitude and longitude.",
    center: { latitude: 12.9716, longitude: 77.5946 },
    zoom: 11,
    neighborhoods: [
      {
        name: "Indiranagar",
        latitude: 12.9784,
        longitude: 77.6408,
        cases: 74,
        severity: 0.94,
        category: "Burglary + UPI fraud",
      },
      {
        name: "Kalasipalya",
        latitude: 12.9609,
        longitude: 77.5754,
        cases: 62,
        severity: 0.88,
        category: "Theft + organized activity",
      },
      {
        name: "HSR Layout",
        latitude: 12.9116,
        longitude: 77.6474,
        cases: 58,
        severity: 0.82,
        category: "Vehicle theft",
      },
      {
        name: "Whitefield",
        latitude: 12.9698,
        longitude: 77.75,
        cases: 46,
        severity: 0.72,
        category: "Cybercrime",
      },
      {
        name: "Yeshwanthpur",
        latitude: 13.025,
        longitude: 77.534,
        cases: 39,
        severity: 0.64,
        category: "Vehicle theft",
      },
      {
        name: "Koramangala",
        latitude: 12.9352,
        longitude: 77.6245,
        cases: 35,
        severity: 0.58,
        category: "Assault + fraud",
      },
      {
        name: "Majestic",
        latitude: 12.9767,
        longitude: 77.5713,
        cases: 31,
        severity: 0.54,
        category: "Pickpocketing",
      },
    ],
  },
  belagavi: {
    title: "Belagavi District Detail",
    subtitle: "Real map tiles with district markers around Belagavi, Gokak and Athani.",
    center: { latitude: 16.05, longitude: 74.68 },
    zoom: 9,
    neighborhoods: [
      {
        name: "Belagavi City",
        latitude: 15.8497,
        longitude: 74.4977,
        cases: 49,
        severity: 0.78,
        category: "Theft + fraud",
      },
      {
        name: "Gokak",
        latitude: 16.169,
        longitude: 74.8239,
        cases: 67,
        severity: 0.9,
        category: "Extortion cluster",
      },
      {
        name: "Athani",
        latitude: 16.7261,
        longitude: 75.0647,
        cases: 31,
        severity: 0.55,
        category: "Vehicle theft",
      },
      {
        name: "Khanapur",
        latitude: 15.6397,
        longitude: 74.5085,
        cases: 28,
        severity: 0.5,
        category: "Border movement",
      },
      {
        name: "Chikkodi",
        latitude: 16.4288,
        longitude: 74.5854,
        cases: 36,
        severity: 0.61,
        category: "Fraud reports",
      },
      {
        name: "Bailhongal",
        latitude: 15.8137,
        longitude: 74.8589,
        cases: 24,
        severity: 0.44,
        category: "Assault",
      },
    ],
  },
  mysuru: {
    title: "Mysuru District Detail",
    subtitle: "Real map tiles with markers around Mysuru city, Nanjangud and Hunsur.",
    center: { latitude: 12.2958, longitude: 76.6394 },
    zoom: 10,
    neighborhoods: [
      {
        name: "Mysuru City",
        latitude: 12.2958,
        longitude: 76.6394,
        cases: 42,
        severity: 0.7,
        category: "tourist theft + fraud",
      },
      {
        name: "Nanjangud",
        latitude: 12.12,
        longitude: 76.68,
        cases: 27,
        severity: 0.52,
        category: "industrial theft",
      },
      {
        name: "Hunsur",
        latitude: 12.3036,
        longitude: 76.2928,
        cases: 25,
        severity: 0.48,
        category: "vehicle theft",
      },
      {
        name: "Chamundi Hill",
        latitude: 12.2722,
        longitude: 76.6703,
        cases: 19,
        severity: 0.38,
        category: "public-place theft",
      },
    ],
  },
  mangaluru: {
    title: "Mangaluru Coastal Detail",
    subtitle: "Real map tiles with coastal crime markers around Mangaluru and Ullal.",
    center: { latitude: 12.9141, longitude: 74.856 },
    zoom: 10,
    neighborhoods: [
      {
        name: "Mangaluru City",
        latitude: 12.9141,
        longitude: 74.856,
        cases: 36,
        severity: 0.62,
        category: "financial fraud",
      },
      {
        name: "Ullal",
        latitude: 12.805,
        longitude: 74.8608,
        cases: 24,
        severity: 0.5,
        category: "coastal movement",
      },
      {
        name: "Surathkal",
        latitude: 13.0068,
        longitude: 74.7943,
        cases: 22,
        severity: 0.47,
        category: "vehicle theft",
      },
      {
        name: "Panambur",
        latitude: 12.9558,
        longitude: 74.8086,
        cases: 21,
        severity: 0.45,
        category: "port-linked theft",
      },
    ],
  },
  kalaburagi: {
    title: "Kalaburagi District Detail",
    subtitle: "Real map tiles with north Karnataka threat markers.",
    center: { latitude: 17.3297, longitude: 76.8343 },
    zoom: 10,
    neighborhoods: [
      {
        name: "Kalaburagi City",
        latitude: 17.3297,
        longitude: 76.8343,
        cases: 33,
        severity: 0.58,
        category: "extortion reports",
      },
      {
        name: "Shahabad",
        latitude: 17.1307,
        longitude: 76.9435,
        cases: 20,
        severity: 0.44,
        category: "gang movement",
      },
      {
        name: "Sedam",
        latitude: 17.178,
        longitude: 77.289,
        cases: 18,
        severity: 0.4,
        category: "assault cluster",
      },
      {
        name: "Aland",
        latitude: 17.5647,
        longitude: 76.5688,
        cases: 17,
        severity: 0.38,
        category: "border route",
      },
    ],
  },
  hubballi: {
    title: "Hubballi-Dharwad Detail",
    subtitle: "Real map tiles with markers around Hubballi, Dharwad and airport corridor.",
    center: { latitude: 15.3647, longitude: 75.124 },
    zoom: 10,
    neighborhoods: [
      {
        name: "Hubballi City",
        latitude: 15.3647,
        longitude: 75.124,
        cases: 34,
        severity: 0.58,
        category: "vehicle theft cartel",
      },
      {
        name: "Dharwad",
        latitude: 15.4589,
        longitude: 75.0078,
        cases: 28,
        severity: 0.52,
        category: "burglary pattern",
      },
      {
        name: "Unkal",
        latitude: 15.3922,
        longitude: 75.1114,
        cases: 22,
        severity: 0.45,
        category: "mobile snatching",
      },
      {
        name: "Navanagar",
        latitude: 15.401,
        longitude: 75.081,
        cases: 18,
        severity: 0.39,
        category: "fraud complaints",
      },
    ],
  },
};

const KARNATAKA_MAP_VIEW = {
  center: { latitude: 14.92, longitude: 76.18 },
  zoom: 7,
};

const DISTRICT_OVERVIEW = [
  {
    key: "bengaluru" as const,
    name: "Bengaluru Urban",
    latitude: 12.9716,
    longitude: 77.5946,
    cases: 312,
    severity: 0.95,
  },
  {
    key: "belagavi" as const,
    name: "Belagavi",
    latitude: 15.8497,
    longitude: 74.4977,
    cases: 178,
    severity: 0.78,
  },
  {
    key: "mysuru" as const,
    name: "Mysuru",
    latitude: 12.2958,
    longitude: 76.6394,
    cases: 122,
    severity: 0.62,
  },
  {
    key: "mangaluru" as const,
    name: "Mangaluru",
    latitude: 12.9141,
    longitude: 74.856,
    cases: 94,
    severity: 0.56,
  },
  {
    key: "kalaburagi" as const,
    name: "Kalaburagi",
    latitude: 17.3297,
    longitude: 76.8343,
    cases: 88,
    severity: 0.52,
  },
  {
    key: "hubballi" as const,
    name: "Hubballi",
    latitude: 15.3647,
    longitude: 75.124,
    cases: 84,
    severity: 0.5,
  },
];

const TILE_SIZE = 256;

function lonLatToPixel(point: GeoPoint, zoom: number) {
  const scale = TILE_SIZE * 2 ** zoom;
  const sin = Math.sin((point.latitude * Math.PI) / 180);
  return {
    x: ((point.longitude + 180) / 360) * scale,
    y: (0.5 - Math.log((1 + sin) / (1 - sin)) / (4 * Math.PI)) * scale,
  };
}

function Analytics() {
  const [selectedMap, setSelectedMap] = useState<CityMapKey | null>(null);
  const { data } = useCrimeSphereQuery(
    ["analytics-dashboard"],
    "/analytics/dashboard",
    FALLBACK_ANALYTICS,
  );
  const criticalCount = data.hotspot_points.filter((point) => point.i >= 0.85).length;
  const highCount = data.hotspot_points.filter((point) => point.i >= 0.65 && point.i < 0.85).length;
  const mediumCount = Math.max(0, data.hotspot_points.length - criticalCount - highCount);

  return (
    <>
      <PageHeader
        title="Crime Analytics"
        subtitle="Spatial, temporal and categorical intelligence across Karnataka."
      />

      <div className="grid lg:grid-cols-4 gap-4 mb-4">
        <Filter
          label="Map level"
          value={selectedMap ? CITY_VIEWS[selectedMap].title : "Karnataka overview"}
        />
        <Filter label="Crime type" value="All categories" />
        <Filter label="Time range" value="Last 30 days" />
        <Filter label="Analysis mode" value="Hotspot detection" />
      </div>

      <div className="grid lg:grid-cols-3 gap-4 mb-4">
        <GlassCard className="lg:col-span-2 h-[440px] relative overflow-hidden p-0">
          {!selectedMap ? (
            <KarnatakaOverview onSelect={setSelectedMap} />
          ) : (
            <CityZoom city={selectedMap} />
          )}

          <div className="absolute top-3 left-3 glass rounded-lg p-2.5">
            <div className="text-[10px] uppercase text-muted-foreground">
              {selectedMap ? "City crime zoom" : "Karnataka district overview"}
            </div>
            <div className="text-xs font-medium mt-0.5">
              {selectedMap
                ? CITY_VIEWS[selectedMap].title
                : `${data.hotspot_points.length} active clusters - ${criticalCount} critical`}
            </div>
          </div>

          <div className="absolute top-3 right-3 flex gap-2">
            {selectedMap ? (
              <Button
                size="sm"
                variant="outline"
                onClick={() => setSelectedMap(null)}
                className="h-8 bg-white/5 border-white/10"
              >
                Back to Karnataka
              </Button>
            ) : (
              <>
                <Button
                  size="sm"
                  variant="outline"
                  onClick={() => setSelectedMap("bengaluru")}
                  className="h-8 bg-white/5 border-white/10"
                >
                  Bengaluru
                </Button>
                <Button
                  size="sm"
                  variant="outline"
                  onClick={() => setSelectedMap("belagavi")}
                  className="h-8 bg-white/5 border-white/10"
                >
                  Belagavi
                </Button>
              </>
            )}
          </div>

          <div className="absolute bottom-3 right-3 glass rounded-lg p-2.5 text-[10px]">
            {selectedMap ? (
              CITY_VIEWS[selectedMap].neighborhoods.slice(0, 4).map((area) => (
                <div
                  key={area.name}
                  className="flex items-center justify-between gap-4 mb-1 last:mb-0"
                >
                  <span>{area.name}</span>
                  <span className="font-mono text-primary">{area.cases}</span>
                </div>
              ))
            ) : (
              <>
                <div className="flex items-center gap-2 mb-1">
                  <span className="w-2 h-2 rounded-full bg-danger" /> Critical ({criticalCount})
                </div>
                <div className="flex items-center gap-2 mb-1">
                  <span className="w-2 h-2 rounded-full bg-warning" /> High ({highCount})
                </div>
                <div className="flex items-center gap-2">
                  <span className="w-2 h-2 rounded-full bg-primary" /> Medium ({mediumCount})
                </div>
              </>
            )}
          </div>
        </GlassCard>

        <GlassCard>
          <div className="text-sm font-medium mb-1">Emerging Hotspot Detection</div>
          <div className="text-xs text-muted-foreground mb-3">
            Areas with crime velocity above 30% WoW
          </div>
          <div className="space-y-2">
            {data.emerging_hotspots.map((h, i) => (
              <motion.div
                key={h.name}
                initial={{ x: 10, opacity: 0 }}
                animate={{ x: 0, opacity: 1 }}
                transition={{ delay: i * 0.08 }}
                className="p-3 rounded-lg bg-white/5"
              >
                <div className="flex items-center justify-between text-xs">
                  <span>{h.name}</span>
                  <span className="font-mono text-danger">+{h.change}%</span>
                </div>
                <div className="mt-2 h-1 rounded-full bg-white/10 overflow-hidden">
                  <motion.div
                    initial={{ width: 0 }}
                    animate={{ width: `${h.change + 30}%` }}
                    transition={{ delay: i * 0.08, duration: 1 }}
                    className="h-full bg-gradient-to-r from-warning to-danger"
                  />
                </div>
              </motion.div>
            ))}
          </div>
        </GlassCard>
      </div>

      <div className="grid lg:grid-cols-3 gap-4">
        <GlassCard className="lg:col-span-2">
          <div className="text-sm font-medium mb-1">Seasonal Crime Analysis</div>
          <div className="text-xs text-muted-foreground mb-3">
            YoY comparison - monthly rolling avg
          </div>
          <ResponsiveContainer width="100%" height={250}>
            <LineChart data={data.crimeTrend}>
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
              <Line type="monotone" dataKey="ipc" stroke="#5aa9ff" strokeWidth={2} dot={false} />
              <Line
                type="monotone"
                dataKey="prev"
                stroke="#a78bfa"
                strokeWidth={2}
                strokeDasharray="4 4"
                dot={false}
              />
            </LineChart>
          </ResponsiveContainer>
        </GlassCard>

        <GlassCard>
          <div className="text-sm font-medium mb-1">Trend signals</div>
          <div className="text-xs text-muted-foreground mb-3">Auto-detected by AI</div>
          {data.trend_signals.map((signal, i) => (
            <motion.div
              key={signal.label}
              initial={{ y: 8, opacity: 0 }}
              animate={{ y: 0, opacity: 1 }}
              transition={{ delay: i * 0.08 }}
              className="flex items-center justify-between p-2.5 rounded-md bg-white/5 mb-2 text-xs"
            >
              <span>{signal.label}</span>
              <Badge variant="outline" className="text-[10px] border-primary/40 text-primary">
                {signal.value}
              </Badge>
            </motion.div>
          ))}
        </GlassCard>
      </div>
    </>
  );
}

function KarnatakaOverview({ onSelect }: { onSelect: (city: CityMapKey) => void }) {
  return (
    <TileMap center={KARNATAKA_MAP_VIEW.center} zoom={KARNATAKA_MAP_VIEW.zoom}>
      {(project) => (
        <>
          {DISTRICT_OVERVIEW.map((district, i) => {
            const point = project(district);
            const color = hotspotTone(district.severity);
            const clickable = "key" in district;
            return (
              <motion.button
                key={district.name}
                initial={{ scale: 0, opacity: 0 }}
                animate={{ scale: 1, opacity: 1 }}
                transition={{ delay: i * 0.06 }}
                onClick={() => clickable && onSelect(district.key)}
                className="absolute -translate-x-1/2 -translate-y-1/2 text-left"
                style={{ left: point.x, top: point.y, cursor: clickable ? "pointer" : "default" }}
                title={`${district.name}: ${district.cases} recent cases${clickable ? " - click to zoom" : ""}`}
              >
                <span
                  className="absolute -inset-3 rounded-full animate-ping opacity-30"
                  style={{ backgroundColor: color }}
                />
                <span
                  className="relative block w-4 h-4 rounded-full border border-white/80 shadow-[0_0_18px_rgba(255,255,255,0.35)]"
                  style={{ backgroundColor: color }}
                />
                <span className="absolute left-5 top-1/2 -translate-y-1/2 whitespace-nowrap rounded-md bg-slate-950/80 px-2 py-1 text-[10px] font-medium text-white border border-white/10">
                  {district.name} - {district.cases}
                </span>
              </motion.button>
            );
          })}
        </>
      )}
    </TileMap>
  );
}

function CityZoom({ city }: { city: CityMapKey }) {
  const view = CITY_VIEWS[city];
  return (
    <motion.div
      initial={{ opacity: 0, scale: 0.96 }}
      animate={{ opacity: 1, scale: 1 }}
      className="absolute inset-0"
    >
      <TileMap center={view.center} zoom={view.zoom}>
        {(project) => (
          <>
            {view.neighborhoods.map((area, i) => {
              const point = project(area);
              const color = hotspotTone(area.severity);
              return (
                <motion.div
                  key={area.name}
                  initial={{ scale: 0, opacity: 0 }}
                  animate={{ scale: 1, opacity: 1 }}
                  transition={{ delay: i * 0.08 }}
                  className="absolute -translate-x-1/2 -translate-y-1/2"
                  style={{ left: point.x, top: point.y }}
                  title={`${area.name}: ${area.cases} cases - ${area.category}`}
                >
                  <span
                    className="absolute -inset-3 rounded-full opacity-25 animate-ping"
                    style={{ backgroundColor: color }}
                  />
                  <span
                    className="relative block w-4 h-4 rounded-full border border-white/80"
                    style={{ backgroundColor: color }}
                  />
                  <span className="absolute left-5 top-1/2 -translate-y-1/2 min-w-max rounded-md border border-white/10 bg-slate-950/85 px-2 py-1 text-[10px] text-white shadow-xl">
                    <span className="font-semibold">{area.name}</span>
                    <span className="ml-1 text-primary">{area.cases}</span>
                  </span>
                </motion.div>
              );
            })}
          </>
        )}
      </TileMap>
      <div className="absolute bottom-3 left-3 glass rounded-lg p-2.5 text-[10px] max-w-sm">
        <div className="font-medium text-xs mb-1">{view.title}</div>
        <div className="text-muted-foreground">{view.subtitle}</div>
      </div>
    </motion.div>
  );
}

function TileMap({
  center,
  zoom,
  children,
}: {
  center: GeoPoint;
  zoom: number;
  children: (project: (point: GeoPoint) => { x: number; y: number }) => ReactNode;
}) {
  const ref = useRef<HTMLDivElement>(null);
  const [size, setSize] = useState({ width: 1040, height: 440 });

  useEffect(() => {
    const element = ref.current;
    if (!element) return;
    const update = () => setSize({ width: element.clientWidth, height: element.clientHeight });
    update();
    const observer = new ResizeObserver(update);
    observer.observe(element);
    return () => observer.disconnect();
  }, []);

  const centerPixel = lonLatToPixel(center, zoom);
  const startX = Math.floor((centerPixel.x - size.width / 2) / TILE_SIZE);
  const endX = Math.floor((centerPixel.x + size.width / 2) / TILE_SIZE);
  const startY = Math.floor((centerPixel.y - size.height / 2) / TILE_SIZE);
  const endY = Math.floor((centerPixel.y + size.height / 2) / TILE_SIZE);
  const maxTile = 2 ** zoom;
  const tiles = [];

  for (let x = startX; x <= endX; x += 1) {
    for (let y = startY; y <= endY; y += 1) {
      if (y < 0 || y >= maxTile) continue;
      const wrappedX = ((x % maxTile) + maxTile) % maxTile;
      tiles.push({
        key: `${x}-${y}`,
        x: x * TILE_SIZE - (centerPixel.x - size.width / 2),
        y: y * TILE_SIZE - (centerPixel.y - size.height / 2),
        src: `https://tile.openstreetmap.org/${zoom}/${wrappedX}/${y}.png`,
      });
    }
  }

  const project = (point: GeoPoint) => {
    const pixel = lonLatToPixel(point, zoom);
    return {
      x: pixel.x - centerPixel.x + size.width / 2,
      y: pixel.y - centerPixel.y + size.height / 2,
    };
  };

  return (
    <div ref={ref} className="absolute inset-0 overflow-hidden bg-slate-900">
      {tiles.map((tile) => (
        <img
          key={tile.key}
          src={tile.src}
          alt=""
          draggable={false}
          className="absolute h-64 w-64 select-none grayscale-[0.18] contrast-110 saturate-[0.9]"
          style={{ left: tile.x, top: tile.y }}
        />
      ))}
      <div className="absolute inset-0 bg-slate-950/30" />
      {children(project)}
      <div className="absolute bottom-1 right-2 rounded bg-slate-950/70 px-1.5 py-0.5 text-[9px] text-white/70">
        © OpenStreetMap contributors
      </div>
    </div>
  );
}

function Filter({ label, value }: { label: string; value: string }) {
  return (
    <div className="glass rounded-lg p-3">
      <div className="text-[10px] uppercase tracking-wider text-muted-foreground">{label}</div>
      <div className="text-sm font-medium mt-0.5">{value}</div>
    </div>
  );
}
