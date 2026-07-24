// Realistic Indian mock data for CrimeSphere AI
export const KPIs = [
  { label: "Total FIRs", value: 48273, delta: +4.2, icon: "FileText", color: "primary" },
  { label: "Active Investigations", value: 1284, delta: -1.8, icon: "Search", color: "cyan" },
  { label: "High Risk Offenders", value: 342, delta: +6.1, icon: "AlertTriangle", color: "danger" },
  { label: "Crime Hotspots", value: 87, delta: +2.3, icon: "MapPin", color: "warning" },
  { label: "Organized Crime Groups", value: 23, delta: 0, icon: "Users", color: "primary" },
  { label: "Financial Crime Alerts", value: 156, delta: +12.4, icon: "Banknote", color: "success" },
];

export const districts = [
  "Bengaluru Urban",
  "Bengaluru Rural",
  "Mysuru",
  "Mangaluru",
  "Hubballi",
  "Belagavi",
  "Kalaburagi",
  "Tumakuru",
  "Shivamogga",
  "Ballari",
  "Vijayapura",
  "Davangere",
  "Raichur",
  "Udupi",
];

export const crimeCategories = [
  { name: "Theft", value: 1240, color: "#5aa9ff" },
  { name: "Burglary", value: 820, color: "#22d3ee" },
  { name: "Assault", value: 640, color: "#f59e0b" },
  { name: "Fraud", value: 520, color: "#a78bfa" },
  { name: "Cybercrime", value: 410, color: "#ef4444" },
  { name: "Narcotics", value: 290, color: "#10b981" },
];

export const crimeTrend = Array.from({ length: 12 }).map((_, i) => ({
  month: ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"][i],
  ipc: [1840, 1765, 1894, 1978, 2032, 1921, 2114, 2260, 2198, 2386, 2472, 2540][i],
  cyber: [312, 338, 356, 402, 448, 471, 526, 584, 608, 655, 704, 742][i],
  prev: [1710, 1688, 1752, 1840, 1896, 1812, 1960, 2024, 2051, 2140, 2236, 2295][i],
}));

export const districtCrime = districts.slice(0, 8).map((d) => ({
  district: d.split(" ")[0],
  cases:
    {
      "Bengaluru Urban": 1248,
      "Bengaluru Rural": 416,
      Mysuru: 734,
      Mangaluru: 612,
      Hubballi: 588,
      Belagavi: 694,
      Kalaburagi: 542,
      Tumakuru: 498,
    }[d] ?? 300,
}));

export const firs = [
  {
    id: "FIR/2025/BLR/0421",
    title: "Burglary at Indiranagar residence",
    dist: "Bengaluru Urban",
    status: "Active",
    risk: "High",
    date: "2025-06-08",
    ps: "Indiranagar PS",
  },
  {
    id: "FIR/2025/MYS/0098",
    title: "Online banking fraud — ₹14.2L",
    dist: "Mysuru",
    status: "Active",
    risk: "Critical",
    date: "2025-06-07",
    ps: "Vijayanagar PS",
  },
  {
    id: "FIR/2025/MNG/0073",
    title: "Vehicle theft — Maruti Swift KA-19",
    dist: "Mangaluru",
    status: "Pending",
    risk: "Medium",
    date: "2025-06-06",
    ps: "Bunder PS",
  },
  {
    id: "FIR/2025/HBL/0212",
    title: "Narcotics seizure — Hubballi bypass",
    dist: "Hubballi",
    status: "Closed",
    risk: "High",
    date: "2025-06-05",
    ps: "Gokul Road PS",
  },
  {
    id: "FIR/2025/BLR/0418",
    title: "Assault outside Brigade Road pub",
    dist: "Bengaluru Urban",
    status: "Active",
    risk: "Medium",
    date: "2025-06-05",
    ps: "Cubbon Park PS",
  },
  {
    id: "FIR/2025/KLB/0044",
    title: "Organized extortion ring — Kalaburagi",
    dist: "Kalaburagi",
    status: "Active",
    risk: "Critical",
    date: "2025-06-03",
    ps: "MB Nagar PS",
  },
];

export const offenders = [
  {
    id: "OFF-1042",
    name: "Ravi Kumar S.",
    age: 34,
    district: "Bengaluru Urban",
    risk: 92,
    cases: 14,
    status: "Wanted",
    aliases: ["Ravi Anna", "RK"],
    gang: "Kalasipalya Crew",
  },
  {
    id: "OFF-2087",
    name: "Mohammed Imran",
    age: 29,
    district: "Hubballi",
    risk: 78,
    cases: 9,
    status: "Surveillance",
    aliases: ["Immu"],
    gang: "—",
  },
  {
    id: "OFF-3120",
    name: "Suresh Naik",
    age: 41,
    district: "Mangaluru",
    risk: 65,
    cases: 6,
    status: "Bail",
    aliases: ["Naik"],
    gang: "Coastal Syndicate",
  },
  {
    id: "OFF-4271",
    name: "Lakshmi Devi",
    age: 37,
    district: "Mysuru",
    risk: 71,
    cases: 8,
    status: "Active",
    aliases: ["Lucky"],
    gang: "—",
  },
  {
    id: "OFF-5523",
    name: "Manjunath Gowda",
    age: 46,
    district: "Tumakuru",
    risk: 88,
    cases: 12,
    status: "Wanted",
    aliases: ["MG"],
    gang: "Sira Group",
  },
  {
    id: "OFF-6611",
    name: "Anil D'Souza",
    age: 32,
    district: "Bengaluru Urban",
    risk: 54,
    cases: 4,
    status: "Bail",
    aliases: [],
    gang: "—",
  },
];

export const alerts = [
  { id: 1, type: "Critical", title: "Repeat burglar active in HSR Layout", time: "12 min ago" },
  {
    id: 2,
    type: "High",
    title: "Suspicious ₹47L transfer flagged — UPI cluster",
    time: "44 min ago",
  },
  {
    id: 3,
    type: "Medium",
    title: "Vehicle KA-05-MJ-2391 sighted at Yeshwantpur toll",
    time: "1 h ago",
  },
  { id: 4, type: "High", title: "New IMEI linked to known narcotics ring", time: "2 h ago" },
];

export const recommendations = [
  "Cross-check FIR/2025/BLR/0421 with 3 prior Indiranagar burglaries — MO match 87%.",
  "Subpoena UPI logs for VPA ravi.k@oksbi — linked to 4 cases.",
  "Deploy patrol to HSR Layout sector 3 between 22:00–02:00 (predicted hotspot).",
  "Add offender OFF-5523 to airport lookout circular — flight risk 0.74.",
];

export const transactions = Array.from({ length: 16 }).map((_, i) => ({
  id: `TXN${100000 + i}`,
  from: ["Ravi K.", "Imran M.", "Shell Corp A", "Coastal Traders", "Mystery Wallet"][i % 5],
  to: ["Mystery Wallet", "Shell Corp B", "Sira Group", "Crypto Exch", "Lucky D."][i % 5],
  amount: [
    1472000, 842000, 620500, 1189000, 276000, 955000, 1735000, 412000, 689000, 230000, 1298000,
    521000, 904000, 338000, 1584000, 774000,
  ][i],
  flag: i % 3 === 1 ? "Normal" : "Suspicious",
  ts: `2025-06-${(i % 9) + 1}`,
}));

export const timelineEvents = [
  { t: "06:12", title: "FIR registered", desc: "Indiranagar PS — burglary report", type: "fir" },
  {
    t: "07:45",
    title: "Forensic team dispatched",
    desc: "Fingerprint & CCTV recovery",
    type: "ops",
  },
  {
    t: "09:30",
    title: "Suspect vehicle identified",
    desc: "KA-05-MJ-2391 spotted on CCTV at 02:14",
    type: "lead",
  },
  {
    t: "11:10",
    title: "Suspect profile generated",
    desc: "AI matched MO to OFF-1042 (92% conf.)",
    type: "ai",
  },
  {
    t: "14:20",
    title: "Surveillance authorized",
    desc: "Court order for IMEI tracking",
    type: "ops",
  },
  {
    t: "18:05",
    title: "Suspect detained",
    desc: "Apprehended at Kalasipalya bus stand",
    type: "arrest",
  },
];

export const navItems = [
  { to: "/dashboard", label: "Dashboard", icon: "LayoutDashboard" },
  { to: "/chat", label: "Crime Intelligence Chat", icon: "MessageSquare" },
  { to: "/ai-chatbot", label: "AI Chatbot", icon: "BrainCircuit" },
  { to: "/network", label: "Criminal Network Analysis", icon: "Network" },
  { to: "/analytics", label: "Crime Analytics", icon: "BarChart3" },
  { to: "/sociological", label: "Sociological Insights", icon: "Users2" },
  { to: "/offenders", label: "Offender Profiling", icon: "UserSearch" },
  { to: "/investigator", label: "Investigator Support", icon: "Briefcase" },
  { to: "/financial", label: "Financial Intelligence", icon: "Banknote" },
  { to: "/forecasting", label: "Crime Forecasting", icon: "TrendingUp" },
  { to: "/xai", label: "Explainable AI", icon: "Brain" },
  { to: "/admin", label: "Administration", icon: "Shield" },
] as const;
