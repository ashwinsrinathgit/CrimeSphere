import { createFileRoute } from "@tanstack/react-router";
import { AppShell, PageHeader, GlassCard } from "@/components/AppShell";
import { motion, AnimatePresence } from "framer-motion";
import { useEffect, useMemo, useState } from "react";
import {
  Play,
  Pause,
  RotateCcw,
  Clock,
  MapPin,
  User,
  AlertCircle,
  Eye,
  Phone,
  FileText,
  ChevronDown,
  ChevronUp,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Slider } from "@/components/ui/slider";
import {
  WITNESS_STATEMENTS,
  CALL_TRANSCRIPTS,
  INVESTIGATION_TIMELINE,
  ACTIVE_INVESTIGATIONS,
} from "@/lib/mock-datasets";
import { cn } from "@/lib/utils";

export const Route = createFileRoute("/crime-reconstruction")({
  head: () => ({ meta: [{ title: "Crime Scene Reconstruction" }] }),
  component: () => (
    <AppShell>
      <CrimeReconstructionPage />
    </AppShell>
  ),
});

interface TimelineEvent {
  id: string;
  time: string;
  timestamp: number;
  type: "crime" | "witness" | "call" | "evidence" | "suspect";
  title: string;
  description: string;
  location?: string;
  suspect?: string;
  evidenceFound?: string[];
  details?: string;
}

interface EventSource {
  type: "fir" | "witness" | "call" | "investigation";
  content: string;
  timestamp?: string;
}

// Parse FIR and generate timeline events
const generateTimelineFromFIR = (
  caseId: string,
  fir: string,
  witnesses: typeof WITNESS_STATEMENTS,
  calls: typeof CALL_TRANSCRIPTS,
  timeline: typeof INVESTIGATION_TIMELINE
): TimelineEvent[] => {
  const events: TimelineEvent[] = [];
  let timeIndex = 0;

  // Add crime event from FIR
  if (fir.includes("burglary")) {
    events.push({
      id: `crime-${timeIndex++}`,
      time: "21:45",
      timestamp: 21.75,
      type: "crime",
      title: "Crime Incident Occurs",
      description: fir.substring(0, 150),
      location: "Indiranagar, 12th Main",
      suspect: "Unknown",
    });
  } else if (fir.includes("fraud")) {
    events.push({
      id: `crime-${timeIndex++}`,
      time: "14:30",
      timestamp: 14.5,
      type: "crime",
      title: "Fraudulent Transaction Detected",
      description: fir.substring(0, 150),
      location: "Online Banking Platform",
    });
  }

  // Add witness statements
  witnesses.slice(0, 2).forEach((witness, idx) => {
    events.push({
      id: `witness-${idx}`,
      time: `${22 + idx}:15`,
      timestamp: 22.25 + idx,
      type: "witness",
      title: `Witness Statement: ${witness.witnessName}`,
      description: witness.statement.substring(0, 120),
      details: witness.statement,
      location: witness.location,
    });
  });

  // Add call transcript events
  calls.slice(0, 2).forEach((call, idx) => {
    events.push({
      id: `call-${idx}`,
      time: `${22 + idx}:${30 + idx * 10}`,
      timestamp: 22.5 + idx * 0.5,
      type: "call",
      title: `Call Transcript: ${call.caller} → ${call.receiver}`,
      description: call.content.substring(0, 120),
      details: call.content,
    });
  });

  // Add timeline events
  timeline.slice(0, 3).forEach((event, idx) => {
    events.push({
      id: `timeline-${idx}`,
      time: event.time,
      timestamp: parseFloat(event.time.split(":")[0]),
      type: "evidence",
      title: event.event,
      description: event.details.substring(0, 120),
      details: event.details,
      location: event.location,
    });
  });

  // Sort by timestamp
  events.sort((a, b) => a.timestamp - b.timestamp);
  return events;
};

// Generate suspect movement based on timeline
const generateSuspectMovement = (
  timeline: TimelineEvent[]
): Array<{ time: string; location: string; activity: string }> => {
  const locations = [
    "Indiranagar, 12th Main",
    "Brigade Road",
    "Whitefield",
    "Koramangala",
    "Cubbon Park",
  ];

  return timeline.slice(0, 5).map((event, idx) => ({
    time: event.time,
    location: event.location || locations[idx % locations.length],
    activity: event.title,
  }));
};

interface Case {
  caseId: string;
  title: string;
  location: string;
  description: string;
}

const CrimeReconstructionPage = () => {
  const cases: Case[] = ACTIVE_INVESTIGATIONS.map((inv) => ({
    caseId: inv.caseId,
    title: inv.caseTitle,
    location: inv.location,
    description: inv.description,
  }));

  const [selectedCase, setSelectedCase] = useState<Case>(cases[0]);
  const [isPlaying, setIsPlaying] = useState(false);
  const [currentEventIndex, setCurrentEventIndex] = useState(0);
  const [playbackSpeed, setPlaybackSpeed] = useState(1);
  const [selectedEventIndex, setSelectedEventIndex] = useState(0);
  const [expandedSections, setExpandedSections] = useState<Set<string>>(
    new Set(["timeline", "movement"])
  );

  // Generate timeline
  const timelineEvents = useMemo(() => {
    return generateTimelineFromFIR(
      selectedCase.caseId,
      selectedCase.description,
      WITNESS_STATEMENTS,
      CALL_TRANSCRIPTS,
      INVESTIGATION_TIMELINE
    );
  }, [selectedCase]);

  const suspectMovement = useMemo(() => {
    return generateSuspectMovement(timelineEvents);
  }, [timelineEvents]);

  // Auto-play animation
  useEffect(() => {
    if (!isPlaying) return;

    const interval = setInterval(() => {
      setCurrentEventIndex((prev) => {
        if (prev >= timelineEvents.length - 1) {
          setIsPlaying(false);
          return prev;
        }
        return prev + 1;
      });
    }, 2000 / playbackSpeed);

    return () => clearInterval(interval);
  }, [isPlaying, playbackSpeed, timelineEvents.length]);

  const toggleSection = (section: string) => {
    const newSet = new Set(expandedSections);
    if (newSet.has(section)) {
      newSet.delete(section);
    } else {
      newSet.add(section);
    }
    setExpandedSections(newSet);
  };

  const currentEvent = timelineEvents[currentEventIndex];

  return (
    <div className="min-h-screen bg-gradient-to-b from-slate-900 via-slate-800 to-slate-900 p-6">
      <PageHeader
        title="Crime Scene Reconstruction Engine"
        subtitle="Analyze incidents through witness statements, call transcripts, and investigation notes"
        icon={<FileText className="w-8 h-8" />}
      />

      <div className="grid grid-cols-1 lg:grid-cols-4 gap-6 mt-8">
        {/* Case Selection Panel */}
        <motion.div
          initial={{ opacity: 0, x: -20 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ delay: 0.1 }}
          className="lg:col-span-1"
        >
          <GlassCard className="p-6">
            <h3 className="text-lg font-bold mb-4 flex items-center gap-2">
              <FileText className="w-5 h-5 text-blue-400" />
              Active Cases
            </h3>

            <div className="space-y-3">
              {cases.map((caseItem) => (
                <motion.button
                  key={caseItem.caseId}
                  onClick={() => {
                    setSelectedCase(caseItem);
                    setCurrentEventIndex(0);
                    setIsPlaying(false);
                  }}
                  whileHover={{ scale: 1.02 }}
                  whileTap={{ scale: 0.98 }}
                  className={cn(
                    "w-full text-left p-3 rounded-lg border-2 transition-all",
                    selectedCase.caseId === caseItem.caseId
                      ? "border-blue-500 bg-blue-500/20"
                      : "border-slate-600 bg-slate-800/50 hover:border-slate-500"
                  )}
                >
                  <p className="font-semibold text-sm">{caseItem.caseId}</p>
                  <p className="text-xs text-slate-300 mt-1">{caseItem.title}</p>
                </motion.button>
              ))}
            </div>

            {/* Case Details */}
            <motion.div
              key={selectedCase.caseId}
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              className="mt-6 p-4 bg-slate-800/50 rounded-lg border border-slate-700"
            >
              <h4 className="font-semibold mb-2">Case Details</h4>
              <div className="space-y-2 text-sm">
                <div>
                  <span className="text-slate-400">FIR ID:</span>
                  <span className="ml-2 font-mono text-blue-300">
                    {selectedCase.caseId}
                  </span>
                </div>
                <div>
                  <span className="text-slate-400">Location:</span>
                  <span className="ml-2">{selectedCase.location}</span>
                </div>
                <div>
                  <span className="text-slate-400">Events:</span>
                  <span className="ml-2 font-bold text-orange-400">
                    {timelineEvents.length}
                  </span>
                </div>
              </div>
            </motion.div>
          </GlassCard>
        </motion.div>

        {/* Main Reconstruction Panel */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.2 }}
          className="lg:col-span-3"
        >
          {/* Playback Controls */}
          <GlassCard className="p-6 mb-6">
            <div className="flex items-center gap-4 mb-4">
              <Button
                size="sm"
                onClick={() => setIsPlaying(!isPlaying)}
                className="bg-blue-600 hover:bg-blue-700"
              >
                {isPlaying ? (
                  <>
                    <Pause className="w-4 h-4 mr-2" /> Pause
                  </>
                ) : (
                  <>
                    <Play className="w-4 h-4 mr-2" /> Play
                  </>
                )}
              </Button>

              <Button
                size="sm"
                variant="outline"
                onClick={() => {
                  setCurrentEventIndex(0);
                  setIsPlaying(false);
                }}
              >
                <RotateCcw className="w-4 h-4" />
              </Button>

              <div className="flex-1 flex items-center gap-3">
                <span className="text-sm text-slate-400">Speed:</span>
                <Slider
                  value={[playbackSpeed]}
                  onValueChange={(val) => setPlaybackSpeed(val[0])}
                  min={0.5}
                  max={3}
                  step={0.5}
                  className="w-32"
                />
                <span className="text-sm font-semibold">{playbackSpeed}x</span>
              </div>

              <Badge variant="secondary">
                Event {currentEventIndex + 1} / {timelineEvents.length}
              </Badge>
            </div>

            {/* Progress Bar */}
            <div className="w-full bg-slate-700 rounded-full h-2">
              <motion.div
                layoutId="progress"
                animate={{
                  width: `${((currentEventIndex + 1) / timelineEvents.length) * 100}%`,
                }}
                className="h-2 bg-gradient-to-r from-blue-500 to-cyan-500 rounded-full"
              />
            </div>
          </GlassCard>

          {/* Current Event Display */}
          <GlassCard className="p-6 mb-6">
            <AnimatePresence mode="wait">
              {currentEvent && (
                <motion.div
                  key={currentEvent.id}
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -20 }}
                  transition={{ duration: 0.4 }}
                >
                  <div className="flex items-start gap-4">
                    {/* Event Icon */}
                    <motion.div
                      animate={{
                        scale: [1, 1.2, 1],
                        rotate: [0, 5, -5, 0],
                      }}
                      transition={{
                        duration: 0.6,
                        repeat: 1,
                      }}
                      className={cn(
                        "p-3 rounded-lg",
                        currentEvent.type === "crime"
                          ? "bg-red-500/20 text-red-400"
                          : currentEvent.type === "witness"
                            ? "bg-amber-500/20 text-amber-400"
                            : currentEvent.type === "call"
                              ? "bg-purple-500/20 text-purple-400"
                              : "bg-green-500/20 text-green-400"
                      )}
                    >
                      {currentEvent.type === "crime" && (
                        <AlertCircle className="w-6 h-6" />
                      )}
                      {currentEvent.type === "witness" && (
                        <Eye className="w-6 h-6" />
                      )}
                      {currentEvent.type === "call" && (
                        <Phone className="w-6 h-6" />
                      )}
                      {currentEvent.type === "evidence" && (
                        <FileText className="w-6 h-6" />
                      )}
                    </motion.div>

                    {/* Event Details */}
                    <div className="flex-1">
                      <div className="flex items-center gap-3 mb-2">
                        <h3 className="text-xl font-bold">
                          {currentEvent.title}
                        </h3>
                        <Badge
                          className={cn(
                            "capitalize",
                            currentEvent.type === "crime"
                              ? "bg-red-500/30 text-red-300"
                              : currentEvent.type === "witness"
                                ? "bg-amber-500/30 text-amber-300"
                                : currentEvent.type === "call"
                                  ? "bg-purple-500/30 text-purple-300"
                                  : "bg-green-500/30 text-green-300"
                          )}
                        >
                          {currentEvent.type}
                        </Badge>
                      </div>

                      <div className="flex flex-wrap gap-4 mb-3 text-sm text-slate-300">
                        {currentEvent.time && (
                          <div className="flex items-center gap-1">
                            <Clock className="w-4 h-4 text-slate-500" />
                            {currentEvent.time}
                          </div>
                        )}
                        {currentEvent.location && (
                          <div className="flex items-center gap-1">
                            <MapPin className="w-4 h-4 text-slate-500" />
                            {currentEvent.location}
                          </div>
                        )}
                        {currentEvent.suspect && (
                          <div className="flex items-center gap-1">
                            <User className="w-4 h-4 text-slate-500" />
                            {currentEvent.suspect}
                          </div>
                        )}
                      </div>

                      <p className="text-slate-300 mb-3">
                        {currentEvent.details || currentEvent.description}
                      </p>

                      {currentEvent.evidenceFound && (
                        <div className="flex gap-2 flex-wrap">
                          {currentEvent.evidenceFound.map((evidence, idx) => (
                            <Badge
                              key={idx}
                              variant="secondary"
                              className="bg-green-500/20 text-green-300"
                            >
                              📌 {evidence}
                            </Badge>
                          ))}
                        </div>
                      )}
                    </div>
                  </div>
                </motion.div>
              )}
            </AnimatePresence>
          </GlassCard>

          {/* Timeline Events List */}
          <div className="space-y-4">
            {/* Timeline Section */}
            <GlassCard className="p-6">
              <button
                onClick={() => toggleSection("timeline")}
                className="w-full flex items-center justify-between mb-4 hover:text-blue-400 transition"
              >
                <h3 className="text-lg font-bold flex items-center gap-2">
                  <Clock className="w-5 h-5 text-blue-400" />
                  Event Timeline
                </h3>
                {expandedSections.has("timeline") ? (
                  <ChevronUp className="w-5 h-5" />
                ) : (
                  <ChevronDown className="w-5 h-5" />
                )}
              </button>

              {expandedSections.has("timeline") && (
                <motion.div
                  initial={{ opacity: 0, height: 0 }}
                  animate={{ opacity: 1, height: "auto" }}
                  exit={{ opacity: 0, height: 0 }}
                  className="space-y-3"
                >
                  {timelineEvents.map((event, idx) => (
                    <motion.button
                      key={event.id}
                      onClick={() => {
                        setCurrentEventIndex(idx);
                        setSelectedEventIndex(idx);
                      }}
                      whileHover={{ scale: 1.01 }}
                      className={cn(
                        "w-full text-left p-3 rounded-lg border-2 transition-all",
                        currentEventIndex === idx
                          ? "border-blue-500 bg-blue-500/20"
                          : "border-slate-600 bg-slate-800/50 hover:border-slate-500"
                      )}
                    >
                      <div className="flex items-start gap-3">
                        <div
                          className={cn(
                            "p-2 rounded mt-1",
                            event.type === "crime"
                              ? "bg-red-500/20 text-red-400"
                              : event.type === "witness"
                                ? "bg-amber-500/20 text-amber-400"
                                : event.type === "call"
                                  ? "bg-purple-500/20 text-purple-400"
                                  : "bg-green-500/20 text-green-400"
                          )}
                        >
                          {event.type === "crime" && (
                            <AlertCircle className="w-4 h-4" />
                          )}
                          {event.type === "witness" && (
                            <Eye className="w-4 h-4" />
                          )}
                          {event.type === "call" && (
                            <Phone className="w-4 h-4" />
                          )}
                          {event.type === "evidence" && (
                            <FileText className="w-4 h-4" />
                          )}
                        </div>
                        <div className="flex-1">
                          <p className="font-semibold">{event.title}</p>
                          <p className="text-xs text-slate-400">
                            {event.time || `Event ${idx + 1}`}
                          </p>
                        </div>
                        <Badge
                          variant="secondary"
                          className="text-xs"
                        >
                          {event.type}
                        </Badge>
                      </div>
                    </motion.button>
                  ))}
                </motion.div>
              )}
            </GlassCard>

            {/* Suspect Movement Section */}
            <GlassCard className="p-6">
              <button
                onClick={() => toggleSection("movement")}
                className="w-full flex items-center justify-between mb-4 hover:text-blue-400 transition"
              >
                <h3 className="text-lg font-bold flex items-center gap-2">
                  <MapPin className="w-5 h-5 text-blue-400" />
                  Suspect Movement Pattern
                </h3>
                {expandedSections.has("movement") ? (
                  <ChevronUp className="w-5 h-5" />
                ) : (
                  <ChevronDown className="w-5 h-5" />
                )}
              </button>

              {expandedSections.has("movement") && (
                <motion.div
                  initial={{ opacity: 0, height: 0 }}
                  animate={{ opacity: 1, height: "auto" }}
                  exit={{ opacity: 0, height: 0 }}
                  className="space-y-3"
                >
                  {suspectMovement.map((movement, idx) => (
                    <motion.div
                      key={idx}
                      initial={{ opacity: 0, x: -20 }}
                      animate={{ opacity: 1, x: 0 }}
                      transition={{ delay: idx * 0.1 }}
                      className="p-4 bg-slate-800/50 rounded-lg border border-slate-700"
                    >
                      <div className="flex items-start gap-4">
                        <motion.div
                          animate={{
                            scale: [1, 1.1, 1],
                          }}
                          transition={{
                            duration: 2,
                            repeat: Infinity,
                          }}
                          className="p-2 bg-blue-500/20 text-blue-400 rounded"
                        >
                          <MapPin className="w-5 h-5" />
                        </motion.div>
                        <div className="flex-1">
                          <p className="font-semibold">{movement.location}</p>
                          <p className="text-sm text-slate-400">
                            {movement.activity}
                          </p>
                          <Badge variant="secondary" className="mt-2 text-xs">
                            🕐 {movement.time}
                          </Badge>
                        </div>
                      </div>
                      {idx < suspectMovement.length - 1 && (
                        <div className="ml-6 mt-3 h-6 border-l-2 border-dashed border-blue-500/50" />
                      )}
                    </motion.div>
                  ))}
                </motion.div>
              )}
            </GlassCard>

            {/* Evidence Sequence Section */}
            <GlassCard className="p-6">
              <button
                onClick={() => toggleSection("evidence")}
                className="w-full flex items-center justify-between mb-4 hover:text-blue-400 transition"
              >
                <h3 className="text-lg font-bold flex items-center gap-2">
                  <AlertCircle className="w-5 h-5 text-blue-400" />
                  Evidence Sequence & Recovery
                </h3>
                {expandedSections.has("evidence") ? (
                  <ChevronUp className="w-5 h-5" />
                ) : (
                  <ChevronDown className="w-5 h-5" />
                )}
              </button>

              {expandedSections.has("evidence") && (
                <motion.div
                  initial={{ opacity: 0, height: 0 }}
                  animate={{ opacity: 1, height: "auto" }}
                  exit={{ opacity: 0, height: 0 }}
                  className="space-y-3"
                >
                  {[
                    { name: "Fingerprints on balcony railing", type: "forensic" },
                    { name: "Broken window latch", type: "physical" },
                    { name: "Recovered jewelry items", type: "stolen" },
                    { name: "Suspect footprints (size 42)", type: "forensic" },
                    {
                      name: "CCTV footage from building",
                      type: "surveillance",
                    },
                  ].map((evidence, idx) => (
                    <motion.div
                      key={idx}
                      initial={{ opacity: 0, x: -20 }}
                      animate={{ opacity: 1, x: 0 }}
                      transition={{ delay: idx * 0.1 }}
                      className="p-4 bg-slate-800/50 rounded-lg border border-green-500/20"
                    >
                      <div className="flex items-center gap-3">
                        <motion.div
                          animate={{
                            rotate: 360,
                          }}
                          transition={{
                            duration: 3,
                            repeat: Infinity,
                          }}
                          className="p-2 bg-green-500/20 text-green-400 rounded-full"
                        >
                          <FileText className="w-4 h-4" />
                        </motion.div>
                        <div className="flex-1">
                          <p className="font-semibold">{evidence.name}</p>
                          <Badge className="mt-2 text-xs bg-green-500/30 text-green-300">
                            {evidence.type}
                          </Badge>
                        </div>
                        <div className="text-right">
                          <Badge variant="secondary">E-{idx + 1}</Badge>
                        </div>
                      </div>
                    </motion.div>
                  ))}
                </motion.div>
              )}
            </GlassCard>
          </div>
        </motion.div>
      </div>

      {/* Summary Statistics */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.4 }}
        className="grid grid-cols-2 md:grid-cols-4 gap-4 mt-8"
      >
        {[
          {
            label: "Timeline Events",
            value: timelineEvents.length,
            color: "from-blue-500 to-blue-600",
          },
          {
            label: "Witnesses",
            value: WITNESS_STATEMENTS.length,
            color: "from-amber-500 to-amber-600",
          },
          {
            label: "Call Records",
            value: CALL_TRANSCRIPTS.length,
            color: "from-purple-500 to-purple-600",
          },
          {
            label: "Evidence Items",
            value: 5,
            color: "from-green-500 to-green-600",
          },
        ].map((stat, idx) => (
          <motion.div
            key={idx}
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ delay: 0.5 + idx * 0.1 }}
            className={`bg-gradient-to-br ${stat.color} p-6 rounded-lg shadow-lg text-white`}
          >
            <p className="text-sm opacity-90">{stat.label}</p>
            <motion.p
              className="text-3xl font-bold mt-2"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ delay: 0.7 + idx * 0.1 }}
            >
              {stat.value}
            </motion.p>
          </motion.div>
        ))}
      </motion.div>
    </div>
  );
};
