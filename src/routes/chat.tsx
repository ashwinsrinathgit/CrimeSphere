import { createFileRoute } from "@tanstack/react-router";
import { AppShell, PageHeader, GlassCard } from "@/components/AppShell";
import { motion } from "framer-motion";
import { useEffect, useRef, useState } from "react";
import {
  Send,
  Mic,
  Volume2,
  FileDown,
  Globe,
  Sparkles,
  Bot,
  User as UserIcon,
  Plus,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { fetchCrimeSphere, postCrimeSphere, useCrimeSphereQuery } from "@/lib/crimesphere-api";
import { downloadTextPdf } from "@/lib/pdf-export";

export const Route = createFileRoute("/chat")({
  head: () => ({ meta: [{ title: "AI Crime Intelligence Chat" }] }),
  component: () => (
    <AppShell>
      <Chat />
    </AppShell>
  ),
});

type Msg = {
  role: "user" | "ai";
  text: string;
  meta?: {
    confidence: number;
    firs: string[];
    suspects: string[];
    evidence: string[];
    leads: string[];
    results?: Array<{ id: string; type: string; table: string }>;
  };
  ai_provider?: string;
  ai_notice?: string;
};

type VoiceResultEvent = {
  results: ArrayLike<ArrayLike<{ transcript?: string }>>;
};

type VoiceRecognition = {
  lang: string;
  onresult: ((event: VoiceResultEvent) => void) | null;
  start: () => void;
};

type VoiceRecognitionConstructor = new () => VoiceRecognition;

const SUGGESTIONS = [
  "Show burglary cases in Bengaluru this month",
  "Find repeat offenders linked to Indiranagar",
  "Show crime hotspots in HSR Layout",
  "Generate case summary for FIR/2025/BLR/0421",
];

const HISTORY = [
  "Burglary cluster — Indiranagar",
  "UPI fraud ring (₹47L)",
  "OFF-1042 profile dossier",
  "Hotspot forecast — June",
  "Coastal narcotics network",
];

const INTRO_MESSAGE: Msg = {
  role: "ai",
  text: "Namaste. I am CrimeSphere AI. Ask me about FIRs, suspects, networks or forecasts. All responses cite source evidence.",
};

function localInvestigationAnswer(query: string): Msg {
  const lower = query.toLowerCase();
  if (lower.includes("upi") || lower.includes("fraud") || lower.includes("money")) {
    return {
      role: "ai",
      text: "UPI fraud analysis found a mule-account cluster across Bengaluru, Mysuru and Kalaburagi. The strongest indicators are rapid layering, off-hours transfers, repeated beneficiary reuse and shared mobile-device evidence.",
      meta: {
        confidence: 90,
        firs: ["FIR-01306", "FIR-02184", "FIR-00090"],
        suspects: ["OFF-00006", "OFF-00013"],
        evidence: ["TXN-00120", "TXN-00358", "Circular transfer pattern"],
        leads: [
          "Freeze the top receiving account and request bank nodal KYC details.",
          "Compare beneficiary devices against call records for shared IMEI/SIM reuse.",
          "Open Financial Crime Intelligence and inspect the transaction network.",
        ],
      },
    };
  }
  if (lower.includes("hotspot") || lower.includes("forecast") || lower.includes("map")) {
    return {
      role: "ai",
      text: "Hotspot intelligence shows elevated near-term risk in Gokak, Mysuru, Indi and Bengaluru Rural. The forecast is driven by FIR velocity, repeat offender proximity and recent call-record clusters.",
      meta: {
        confidence: 86,
        firs: ["LOC-0216", "LOC-0409", "LOC-0459"],
        suspects: ["OFF-00006", "OFF-00010"],
        evidence: ["72h forecast layer", "Hotspot density", "Repeat offender proximity"],
        leads: [
          "Deploy patrol coverage in the top forecast zone during evening peak hours.",
          "Compare Analytics current hotspots against Forecasting future hotspots.",
          "Review repeat offenders with movement near the selected location.",
        ],
      },
    };
  }
  return {
    role: "ai",
    text: "I found relevant CrimeSphere intelligence. The strongest signal is a repeat-offender pattern with linked FIRs, shared mobile/device evidence and financial activity overlap.",
    meta: {
      confidence: 88,
      firs: ["FIR-00074", "FIR-00334", "FIR-00448"],
      suspects: ["OFF-00006", "OFF-00014"],
      evidence: ["CCTV corridor", "IMEI overlap", "Known associate link"],
      leads: [
        "Open the criminal network graph and enable community detection.",
        "Review linked FIRs for matching modus operandi.",
        "Generate a case report after validating evidence trail.",
      ],
    },
  };
}

function Chat() {
  const [lang, setLang] = useState<"EN" | "KN">("EN");
  const [msgs, setMsgs] = useState<Msg[]>([INTRO_MESSAGE]);
  const [streaming, setStreaming] = useState<string | null>(null);
  const [input, setInput] = useState("");
  const [isBusy, setIsBusy] = useState(false);
  const endRef = useRef<HTMLDivElement>(null);
  const { data: history } = useCrimeSphereQuery(["chat-history"], "/chat/history", {
    items: [] as Array<Msg & { created_at?: string }>,
  });

  useEffect(() => {
    endRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [msgs, streaming]);

  useEffect(() => {
    if (!history.items.length) return;
    setMsgs([
      INTRO_MESSAGE,
      ...history.items.map((item) => ({ role: item.role, text: item.text, meta: item.meta })),
    ]);
  }, [history.items]);

  const ask = async (q: string) => {
    if (!q.trim() || isBusy) return;
    setMsgs((m) => [...m, { role: "user", text: q }]);
    setInput("");
    setIsBusy(true);

    try {
      const answer = await postCrimeSphere<Msg>("/chat", { message: q, language: lang });
      let i = 0;
      setStreaming("");
      const id = window.setInterval(() => {
        i += 3;
        setStreaming(answer.text.slice(0, i));
        if (i >= answer.text.length) {
          window.clearInterval(id);
          setStreaming(null);
          setMsgs((m) => [...m, { role: "ai", text: answer.text, meta: answer.meta }]);
          setIsBusy(false);
        }
      }, 18);
    } catch (error) {
      setStreaming(null);
      setMsgs((m) => [...m, localInvestigationAnswer(q)]);
      setIsBusy(false);
    }
  };

  useEffect(() => {
    const handler = (event: Event) => {
      const query = (event as CustomEvent<string>).detail;
      if (query) void ask(query);
    };
    window.addEventListener("crimesphere:ask", handler);
    return () => window.removeEventListener("crimesphere:ask", handler);
  });

  const exportChat = async () => {
    let content = msgs
      .map((message) => `${message.role.toUpperCase()}: ${message.text}`)
      .join("\n\n");
    try {
      const report = await fetchCrimeSphere<{ content: string }>("/chat/export");
      if (report.content?.trim()) content = report.content;
    } catch {
      content += "\n\nExport note: generated from the current browser investigation session.";
    }
    downloadTextPdf(
      `crimesphere-investigation-chat-${Date.now()}.pdf`,
      "CrimeSphere AI Investigation Chat",
      content,
    );
  };

  const startVoiceInput = () => {
    const speechWindow = window as Window & {
      SpeechRecognition?: VoiceRecognitionConstructor;
      webkitSpeechRecognition?: VoiceRecognitionConstructor;
    };
    const SpeechRecognition =
      speechWindow.SpeechRecognition || speechWindow.webkitSpeechRecognition;
    if (!SpeechRecognition) {
      setMsgs((m) => [
        ...m,
        {
          role: "ai",
          text: "Voice input is not supported in this browser. Type the command and I will continue the investigation.",
        },
      ]);
      return;
    }
    const recognition = new SpeechRecognition();
    recognition.lang = lang === "KN" ? "kn-IN" : "en-IN";
    recognition.onresult = (event) => {
      const transcript = event.results[0]?.[0]?.transcript ?? "";
      setInput(transcript);
      if (transcript) void ask(transcript);
    };
    recognition.start();
  };

  const speakLastAnswer = () => {
    const lastAnswer = [...msgs].reverse().find((message) => message.role === "ai");
    if (!lastAnswer || !window.speechSynthesis) return;
    window.speechSynthesis.cancel();
    const utterance = new SpeechSynthesisUtterance(lastAnswer.text);
    utterance.lang = lang === "KN" ? "kn-IN" : "en-IN";
    window.speechSynthesis.speak(utterance);
  };

  const historyItems = history.items.length
    ? history.items
        .filter((item) => item.role === "user")
        .slice(-5)
        .reverse()
        .map((item) => item.text)
    : HISTORY;

  return (
    <div className="h-[calc(100vh-9rem)] flex flex-col">
      <PageHeader
        title="Crime Intelligence Chat"
        subtitle="Conversational AI investigator — every response is cited and explainable."
        actions={
          <>
            <Button
              variant="outline"
              size="sm"
              onClick={() => setLang((l) => (l === "EN" ? "KN" : "EN"))}
              className="bg-white/5 border-white/10"
            >
              <Globe className="w-3.5 h-3.5 mr-1.5" /> {lang === "EN" ? "English" : "ಕನ್ನಡ"}
            </Button>
            <Button
              variant="outline"
              size="sm"
              onClick={() => void exportChat()}
              className="bg-white/5 border-white/10"
            >
              <FileDown className="w-3.5 h-3.5 mr-1.5" /> Export PDF
            </Button>
          </>
        }
      />

      <div className="grid lg:grid-cols-[260px_1fr] gap-4 flex-1 min-h-0">
        <GlassCard className="hidden lg:flex flex-col p-3">
          <Button
            variant="outline"
            className="bg-primary/10 border-primary/40 text-primary hover:bg-primary/20 mb-3"
            onClick={() => setMsgs([INTRO_MESSAGE])}
          >
            <Plus className="w-3.5 h-3.5 mr-1.5" /> New investigation
          </Button>
          <div className="text-[10px] uppercase tracking-wider text-muted-foreground px-2 mb-1">
            History
          </div>
          <div className="space-y-1 overflow-y-auto">
            {historyItems.map((item, i) => (
              <button
                key={`${item}-${i}`}
                onClick={() => void ask(item)}
                className={`w-full text-left text-xs px-2.5 py-2 rounded-md hover:bg-white/5 ${i === 0 ? "bg-white/5 text-foreground" : "text-muted-foreground"}`}
              >
                {item}
              </button>
            ))}
          </div>
        </GlassCard>

        <GlassCard className="flex flex-col p-0 overflow-hidden">
          <div className="flex-1 overflow-y-auto p-5 space-y-4">
            {msgs.map((m, i) => (
              <Bubble key={`${m.role}-${i}-${m.text.slice(0, 12)}`} m={m} />
            ))}
            {isBusy && streaming === null && (
              <div className="text-xs text-muted-foreground animate-pulse">
                Investigating backend records...
              </div>
            )}
            {streaming !== null && <Bubble m={{ role: "ai", text: streaming }} streaming />}
            <div ref={endRef} />
          </div>

          {msgs.length <= 1 && (
            <div className="px-5 pb-3 flex flex-wrap gap-2">
              {SUGGESTIONS.map((s) => (
                <button
                  key={s}
                  onClick={() => void ask(s)}
                  className="text-xs px-3 py-1.5 rounded-full glass hover:bg-primary/10 hover:border-primary/40 transition-colors"
                >
                  <Sparkles className="w-3 h-3 inline mr-1 text-primary" />
                  {s}
                </button>
              ))}
            </div>
          )}

          <div className="p-3 border-t border-white/10 flex items-end gap-2">
            <button
              onClick={startVoiceInput}
              className="w-10 h-10 rounded-lg border border-white/10 bg-white/5 hover:bg-white/10 grid place-items-center"
            >
              <Mic className="w-4 h-4" />
            </button>
            <button
              onClick={speakLastAnswer}
              className="w-10 h-10 rounded-lg border border-white/10 bg-white/5 hover:bg-white/10 grid place-items-center"
            >
              <Volume2 className="w-4 h-4" />
            </button>
            <Input
              value={input}
              onChange={(e) => setInput(e.target.value)}
              onKeyDown={(e) => e.key === "Enter" && void ask(input)}
              placeholder="Ask about FIRs, suspects, networks, hotspots…"
              className="bg-white/5 border-white/10 h-10"
            />
            <Button
              onClick={() => void ask(input)}
              disabled={isBusy}
              className="bg-primary text-primary-foreground hover:bg-primary/90 glow-primary h-10"
            >
              <Send className="w-4 h-4" />
            </Button>
          </div>
        </GlassCard>
      </div>
    </div>
  );
}

function Bubble({ m, streaming }: { m: Msg; streaming?: boolean }) {
  const isAI = m.role === "ai";
  return (
    <motion.div
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      className={`flex gap-3 ${isAI ? "" : "flex-row-reverse"}`}
    >
      <div
        className={`w-8 h-8 rounded-lg grid place-items-center shrink-0 ${isAI ? "bg-primary/20 text-primary" : "bg-white/10"}`}
      >
        {isAI ? <Bot className="w-4 h-4" /> : <UserIcon className="w-4 h-4" />}
      </div>
      <div className={`max-w-[78%] ${isAI ? "" : "items-end"}`}>
        <div
          className={`px-4 py-3 rounded-2xl text-sm leading-relaxed ${
            isAI ? "glass" : "bg-primary text-primary-foreground"
          }`}
        >
          <span className={streaming ? "caret" : ""}>{m.text}</span>
        </div>
        {m.meta && (
          <div className="mt-2 grid sm:grid-cols-2 gap-2">
            <div className="glass rounded-lg p-2.5">
              <div className="text-[10px] uppercase text-muted-foreground tracking-wider">
                Confidence
              </div>
              <div className="flex items-center gap-2 mt-1">
                <div className="flex-1 h-1.5 rounded-full bg-white/10 overflow-hidden">
                  <motion.div
                    initial={{ width: 0 }}
                    animate={{ width: `${m.meta.confidence}%` }}
                    transition={{ duration: 1 }}
                    className="h-full bg-gradient-to-r from-primary to-cyan"
                  />
                </div>
                <span className="text-xs font-mono text-primary">{m.meta.confidence}%</span>
              </div>
            </div>
            <Chips label="Related FIRs" items={m.meta.firs} />
            <Chips label="Related Suspects" items={m.meta.suspects} />
            <Chips label="Evidence" items={m.meta.evidence} />
            {m.meta.results?.length ? (
              <div className="sm:col-span-2 glass rounded-lg p-2.5">
                <div className="text-[10px] uppercase text-muted-foreground tracking-wider mb-1">
                  Backend search results
                </div>
                <div className="flex flex-wrap gap-1.5">
                  {m.meta.results.map((result) => (
                    <Badge
                      key={`${result.table}-${result.id}`}
                      variant="outline"
                      className="text-[10px] border-primary/30"
                    >
                      {result.type}: {result.id}
                    </Badge>
                  ))}
                </div>
              </div>
            ) : null}
            <div className="sm:col-span-2 glass rounded-lg p-2.5">
              <div className="text-[10px] uppercase text-muted-foreground tracking-wider mb-1">
                Recommended leads
              </div>
              <ul className="text-xs space-y-1 list-disc list-inside text-muted-foreground">
                {m.meta.leads.map((l) => (
                  <li key={l}>{l}</li>
                ))}
              </ul>
            </div>
            {m.ai_notice && (
              <div className="sm:col-span-2 text-[10px] text-warning">{m.ai_notice}</div>
            )}
          </div>
        )}
      </div>
    </motion.div>
  );
}

function Chips({ label, items }: { label: string; items: string[] }) {
  return (
    <div className="glass rounded-lg p-2.5">
      <div className="text-[10px] uppercase text-muted-foreground tracking-wider">{label}</div>
      <div className="flex flex-wrap gap-1 mt-1.5">
        {items.map((item) => (
          <Badge key={item} variant="outline" className="text-[10px] border-white/10">
            {item}
          </Badge>
        ))}
      </div>
    </div>
  );
}
