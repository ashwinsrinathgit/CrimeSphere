import { Link, useNavigate, useRouterState } from "@tanstack/react-router";
import { useState, type ReactNode } from "react";
import { AnimatePresence, motion } from "framer-motion";
import {
  LayoutDashboard,
  MessageSquare,
  Network,
  BarChart3,
  Users2,
  UserSearch,
  Briefcase,
  Banknote,
  TrendingUp,
  Brain,
  BrainCircuit,
  Shield,
  Search,
  Bell,
  Globe,
  ChevronLeft,
  ChevronRight,
  LogOut,
  Shield as ShieldIcon,
} from "lucide-react";
import { Particles } from "./Particles";
import { navItems } from "@/lib/mock";
import { cn } from "@/lib/utils";
import { Input } from "@/components/ui/input";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Badge } from "@/components/ui/badge";

const ICONS: Record<string, React.ComponentType<{ className?: string }>> = {
  LayoutDashboard,
  MessageSquare,
  Network,
  BarChart3,
  Users2,
  UserSearch,
  Briefcase,
  Banknote,
  TrendingUp,
  Brain,
  BrainCircuit,
  Shield,
};

const KN_LABELS: Record<string, string> = {
  "Command Dashboard": "ಕಮಾಂಡ್ ಡ್ಯಾಶ್‌ಬೋರ್ಡ್",
  "AI Investigator": "ಎಐ ತನಿಖಾಧಿಕಾರಿ",
  "Criminal Network Analysis": "ಅಪರಾಧ ಜಾಲ ವಿಶ್ಲೇಷಣೆ",
  "Crime Analytics": "ಅಪರಾಧ ವಿಶ್ಲೇಷಣೆ",
  "Sociological Insights": "ಸಾಮಾಜಿಕ ಒಳನೋಟಗಳು",
  "Offender Profiling": "ಆರೋಪಿ ಪ್ರೊಫೈಲಿಂಗ್",
  "Investigator Support": "ತನಿಖಾ ಸಹಾಯ",
  "Financial Intelligence": "ಹಣಕಾಸು ಗುಪ್ತಚರ",
  "Crime Forecasting": "ಅಪರಾಧ ಮುನ್ಸೂಚನೆ",
  "Explainable AI": "ವಿವರಣಾತ್ಮಕ ಎಐ",
  Administration: "ನಿರ್ವಹಣೆ",
};

function translateAlert(message: string) {
  if (message.includes("Repeat burglar")) return "HSR Layout ನಲ್ಲಿ ಪುನರಾವರ್ತಿತ ಕಳ್ಳ ಸಕ್ರಿಯ";
  if (message.includes("UPI cluster")) return "ರೂ 47L UPI ಗುಂಪು ಗುರುತಿಸಲಾಗಿದೆ";
  if (message.includes("Yeshwantpur")) return "KA-05-MJ-2391 ಯಶವಂತಪುರ ಟೋಲ್‌ನಲ್ಲಿ ಕಂಡುಬಂದಿದೆ";
  return message;
}

export function AppShell({ children }: { children: ReactNode }) {
  const [collapsed, setCollapsed] = useState(false);
  const [lang, setLang] = useState<"EN" | "KN">("EN");
  const [searchQuery, setSearchQuery] = useState("");
  const navigate = useNavigate();
  const pathname = useRouterState({ select: (s) => s.location.pathname });

  const runSearch = () => {
    const query = searchQuery.trim();
    if (!query) return;
    void navigate({ to: "/chat" });
    window.setTimeout(() => {
      window.dispatchEvent(new CustomEvent("crimesphere:ask", { detail: query }));
    }, 600);
  };

  return (
    <div className="relative min-h-screen text-foreground">
      <Particles />

      <div className="relative z-10 flex min-h-screen">
        {/* Sidebar */}
        <motion.aside
          animate={{ width: collapsed ? 76 : 268 }}
          transition={{ type: "spring", stiffness: 260, damping: 28 }}
          className="glass-strong sticky top-0 h-screen border-r border-white/10 flex flex-col"
        >
          <div className="flex items-center gap-3 px-4 h-16 border-b border-white/10">
            <div className="relative">
              <div className="w-9 h-9 rounded-lg bg-gradient-to-br from-primary to-cyan grid place-items-center glow-primary">
                <ShieldIcon className="w-4 h-4 text-background" />
              </div>
              <span className="absolute -top-1 -right-1 w-2 h-2 rounded-full bg-success pulse-ring" />
            </div>
            <AnimatePresence>
              {!collapsed && (
                <motion.div
                  initial={{ opacity: 0, x: -8 }}
                  animate={{ opacity: 1, x: 0 }}
                  exit={{ opacity: 0, x: -8 }}
                  className="flex flex-col leading-tight"
                >
                  <span className="text-sm font-semibold tracking-wide text-gradient">
                    CRIMESPHERE
                  </span>
                  <span className="text-[10px] text-muted-foreground uppercase tracking-[0.18em]">
                    AI · Intel Command
                  </span>
                </motion.div>
              )}
            </AnimatePresence>
          </div>

          <nav className="flex-1 overflow-y-auto px-2 py-3 space-y-1 scrollbar-thin">
            {navItems.map((item, idx) => {
              const Icon = ICONS[item.icon];
              const active =
                pathname === item.to || (item.to !== "/dashboard" && pathname.startsWith(item.to));
              return (
                <motion.div
                  key={item.to}
                  initial={{ opacity: 0, x: -10 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ delay: idx * 0.03 }}
                >
                  <Link
                    to={item.to}
                    className={cn(
                      "group relative flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm transition-all",
                      active
                        ? "bg-primary/15 text-foreground glow-primary"
                        : "text-muted-foreground hover:bg-white/5 hover:text-foreground",
                    )}
                  >
                    {active && (
                      <motion.span
                        layoutId="active-pill"
                        className="absolute left-0 top-1/2 -translate-y-1/2 w-1 h-6 rounded-r bg-primary"
                      />
                    )}
                    <Icon className="w-4 h-4 shrink-0" />
                    {!collapsed && (
                      <span className="truncate">
                        {lang === "KN" ? (KN_LABELS[item.label] ?? item.label) : item.label}
                      </span>
                    )}
                  </Link>
                </motion.div>
              );
            })}
          </nav>

          <button
            onClick={() => setCollapsed((c) => !c)}
            className="m-3 mt-0 flex items-center justify-center gap-2 rounded-lg border border-white/10 bg-white/5 hover:bg-white/10 py-2 text-xs text-muted-foreground"
          >
            {collapsed ? (
              <ChevronRight className="w-4 h-4" />
            ) : (
              <>
                <ChevronLeft className="w-4 h-4" /> {lang === "KN" ? "ಕುಗ್ಗಿಸಿ" : "Collapse"}
              </>
            )}
          </button>
        </motion.aside>

        {/* Main */}
        <div className="flex-1 min-w-0 flex flex-col">
          {/* Topbar */}
          <header className="sticky top-0 z-20 glass border-b border-white/10 h-16 flex items-center gap-3 px-4 md:px-6">
            <div className="hidden md:flex items-center gap-2 text-xs text-muted-foreground font-mono">
              <span className="w-1.5 h-1.5 rounded-full bg-success animate-pulse" />
              <span>SECURE CHANNEL · TLS 1.3</span>
              <span className="opacity-50">|</span>
              <span>OPS ROOM · KARNATAKA STATE POLICE</span>
            </div>
            <div className="flex-1 max-w-xl mx-auto relative">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
              <Input
                value={searchQuery}
                onChange={(event) => setSearchQuery(event.target.value)}
                onKeyDown={(event) => {
                  if (event.key === "Enter") runSearch();
                }}
                placeholder="Search FIRs, suspects, vehicles, IMEI, UPI…"
                className="pl-9 bg-white/5 border-white/10 placeholder:text-muted-foreground/70 focus-visible:ring-primary/40"
              />
              <button
                onClick={runSearch}
                className="hidden md:inline-flex absolute right-2 top-1/2 -translate-y-1/2 text-[10px] px-2 py-0.5 rounded border border-white/10 text-muted-foreground hover:text-foreground hover:bg-white/10"
              >
                ASK
              </button>
            </div>

            <button
              onClick={() => setLang((l) => (l === "EN" ? "KN" : "EN"))}
              className="hidden sm:flex items-center gap-1.5 text-xs rounded-md border border-white/10 bg-white/5 hover:bg-white/10 px-2.5 py-1.5"
            >
              <Globe className="w-3.5 h-3.5" /> {lang}
            </button>

            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <button className="relative flex items-center justify-center w-9 h-9 rounded-md border border-white/10 bg-white/5 hover:bg-white/10">
                  <Bell className="w-4 h-4" />
                  <span className="absolute top-1 right-1 w-2 h-2 rounded-full bg-danger pulse-ring" />
                </button>
              </DropdownMenuTrigger>
              <DropdownMenuContent align="end" className="w-80 glass-strong">
                <DropdownMenuLabel>Live Intelligence Feed</DropdownMenuLabel>
                <DropdownMenuSeparator />
                {[
                  ["CRITICAL", "Repeat burglar active — HSR Layout"],
                  ["HIGH", "₹47L UPI cluster flagged"],
                  ["MED", "KA-05-MJ-2391 at Yeshwantpur toll"],
                ].map(([t, m]) => (
                  <DropdownMenuItem key={m} className="flex flex-col items-start gap-1 py-2">
                    <Badge
                      variant="outline"
                      className={cn(
                        "text-[10px]",
                        t === "CRITICAL" && "border-danger/40 text-danger",
                        t === "HIGH" && "border-warning/40 text-warning",
                      )}
                    >
                      {t}
                    </Badge>
                    <span className="text-xs">{m}</span>
                  </DropdownMenuItem>
                ))}
              </DropdownMenuContent>
            </DropdownMenu>

            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <button className="flex items-center gap-2 pl-1 pr-2 py-1 rounded-md border border-white/10 bg-white/5 hover:bg-white/10">
                  <Avatar className="w-7 h-7">
                    <AvatarFallback className="bg-primary/20 text-primary text-xs">
                      IK
                    </AvatarFallback>
                  </Avatar>
                  <div className="hidden md:flex flex-col items-start leading-tight">
                    <span className="text-xs font-medium">Insp. Karthik R.</span>
                    <span className="text-[10px] text-muted-foreground">Crime Branch · KSP</span>
                  </div>
                </button>
              </DropdownMenuTrigger>
              <DropdownMenuContent align="end" className="w-56 glass-strong">
                <DropdownMenuLabel>My Account</DropdownMenuLabel>
                <DropdownMenuSeparator />
                <DropdownMenuItem asChild>
                  <Link to="/offenders">Profile</Link>
                </DropdownMenuItem>
                <DropdownMenuItem asChild>
                  <Link to="/admin">Audit log</Link>
                </DropdownMenuItem>
                <DropdownMenuSeparator />
                <DropdownMenuItem asChild>
                  <Link to="/" className="flex items-center gap-2">
                    <LogOut className="w-3.5 h-3.5" /> Sign out
                  </Link>
                </DropdownMenuItem>
              </DropdownMenuContent>
            </DropdownMenu>
          </header>

          {/* Page */}
          <main className="flex-1 p-4 md:p-6 lg:p-8">
            <AnimatePresence mode="wait">
              <motion.div
                key={pathname}
                initial={{ opacity: 0, y: 12 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -8 }}
                transition={{ duration: 0.35, ease: "easeOut" }}
              >
                {children}
              </motion.div>
            </AnimatePresence>
          </main>
        </div>
      </div>
    </div>
  );
}

export function PageHeader({
  title,
  subtitle,
  actions,
}: {
  title: string;
  subtitle?: string;
  actions?: ReactNode;
}) {
  return (
    <div className="flex flex-wrap items-end justify-between gap-3 mb-6">
      <div>
        <h1 className="text-2xl md:text-3xl font-semibold tracking-tight">{title}</h1>
        {subtitle && <p className="text-sm text-muted-foreground mt-1">{subtitle}</p>}
      </div>
      {actions && <div className="flex gap-2">{actions}</div>}
    </div>
  );
}

export function GlassCard({ children, className }: { children: ReactNode; className?: string }) {
  return <div className={cn("glass rounded-xl p-5", className)}>{children}</div>;
}
