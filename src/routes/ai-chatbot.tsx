import { createFileRoute } from "@tanstack/react-router";
import { useCallback, useEffect, useMemo, useRef, useState, type ReactNode } from "react";
import {
  Bot,
  Check,
  Copy,
  Download,
  FileDown,
  MessageSquarePlus,
  Pencil,
  Play,
  RotateCcw,
  Search,
  Send,
  Sparkles,
  Square,
  Trash2,
  User,
  X,
} from "lucide-react";
import { AppShell, GlassCard, PageHeader } from "@/components/AppShell";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { fetchCrimeSphere, postCrimeSphere, requestCrimeSphere } from "@/lib/crimesphere-api";
import { downloadTextPdf } from "@/lib/pdf-export";

export const Route = createFileRoute("/ai-chatbot")({
  head: () => ({ meta: [{ title: "AI Chatbot · CrimeSphere" }] }),
  component: () => (
    <AppShell>
      <AIChatbot />
    </AppShell>
  ),
});

type ChatMessage = {
  id: string;
  role: "user" | "assistant";
  content: string;
  created_at: string;
  model?: string;
  provider?: string;
  response_time_ms?: number;
  error_code?: string;
};

type Conversation = {
  id: string;
  title: string;
  created_at: string;
  updated_at: string;
  messages: ChatMessage[];
};

type ConversationSummary = Omit<Conversation, "messages"> & { message_count: number };

type ExportResponse = {
  format: string;
  filename: string;
  content: string;
};

const SUGGESTED_PROMPTS = [
  "Analyze this FIR and list the next investigation steps",
  "Summarize this case with evidence, assumptions, and limitations",
  "Explain recent crime trends in Karnataka",
  "Generate an investigation timeline template",
  "Assess financial fraud indicators in the available records",
  "Explain how to analyze a criminal network safely",
];

const ACTIVE_CONVERSATION_KEY = "crimesphere.ai-chatbot.active-conversation";

function makeLocalMessage(role: ChatMessage["role"], content: string): ChatMessage {
  return { id: `local-${Date.now()}`, role, content, created_at: new Date().toISOString() };
}

function formatTime(value: string) {
  return new Intl.DateTimeFormat(undefined, { hour: "2-digit", minute: "2-digit" }).format(
    new Date(value),
  );
}

function formatDate(value: string) {
  return new Intl.DateTimeFormat(undefined, { month: "short", day: "numeric" }).format(
    new Date(value),
  );
}

function AIChatbot() {
  const [conversations, setConversations] = useState<ConversationSummary[]>([]);
  const [conversation, setConversation] = useState<Conversation | null>(null);
  const [conversationSearch, setConversationSearch] = useState("");
  const [input, setInput] = useState("");
  const [isLoading, setIsLoading] = useState(true);
  const [isBusy, setIsBusy] = useState(false);
  const [isStreaming, setIsStreaming] = useState(false);
  const [streamingMessage, setStreamingMessage] = useState<ChatMessage | null>(null);
  const [editingTitle, setEditingTitle] = useState(false);
  const [titleDraft, setTitleDraft] = useState("");
  const [statusMessage, setStatusMessage] = useState("");
  const [modelStatus, setModelStatus] = useState<{ configured: boolean; model: string } | null>(
    null,
  );
  const endRef = useRef<HTMLDivElement>(null);
  const isStreamingRef = useRef(false);

  const refreshConversations = useCallback(async (query = "") => {
    const result = await fetchCrimeSphere<{ items: ConversationSummary[] }>(
      `/ai-chatbot/conversations${query.trim() ? `?query=${encodeURIComponent(query.trim())}` : ""}`,
    );
    setConversations(result.items);
    return result.items;
  }, []);

  const loadConversation = useCallback(async (conversationId: string) => {
    const result = await fetchCrimeSphere<Conversation>(
      `/ai-chatbot/conversations/${conversationId}`,
    );
    setConversation(result);
    setTitleDraft(result.title);
    window.localStorage.setItem(ACTIVE_CONVERSATION_KEY, result.id);
  }, []);

  const createConversation = useCallback(async () => {
    const result = await postCrimeSphere<Conversation>("/ai-chatbot/conversations", {});
    setConversation(result);
    setTitleDraft(result.title);
    window.localStorage.setItem(ACTIVE_CONVERSATION_KEY, result.id);
    await refreshConversations();
  }, [refreshConversations]);

  useEffect(() => {
    const bootstrap = async () => {
      try {
        const [items] = await Promise.all([
          refreshConversations(""),
          fetchCrimeSphere<{ configured: boolean; model: string }>("/ai/status").then(
            setModelStatus,
          ),
        ]);
        const activeId = window.localStorage.getItem(ACTIVE_CONVERSATION_KEY);
        const active = items.find((item) => item.id === activeId) ?? items[0];
        if (active) await loadConversation(active.id);
        else await createConversation();
      } catch {
        setStatusMessage("The chatbot backend is unavailable. Start FastAPI and try again.");
      } finally {
        setIsLoading(false);
      }
    };
    void bootstrap();
  }, [createConversation, loadConversation, refreshConversations]);

  useEffect(() => {
    endRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [conversation?.messages, streamingMessage]);

  useEffect(() => {
    if (isLoading) return;
    const timer = window.setTimeout(() => {
      void refreshConversations(conversationSearch).catch(() => undefined);
    }, 250);
    return () => window.clearTimeout(timer);
  }, [conversationSearch, isLoading, refreshConversations]);

  const streamResponse = async (response: ChatMessage) => {
    isStreamingRef.current = true;
    setIsStreaming(true);
    setStreamingMessage({ ...response, content: "" });
    for (let index = 0; index <= response.content.length; index += 3) {
      if (!isStreamingRef.current) return;
      setStreamingMessage({ ...response, content: response.content.slice(0, index) });
      await new Promise((resolve) => window.setTimeout(resolve, 12));
    }
    if (isStreamingRef.current) {
      setConversation((current) =>
        current ? { ...current, messages: [...current.messages, response] } : current,
      );
    }
    setStreamingMessage(null);
    setIsStreaming(false);
    isStreamingRef.current = false;
  };

  const sendMessage = async (content = input) => {
    const trimmed = content.trim();
    if (!trimmed || !conversation || isBusy) return;
    const userMessage = makeLocalMessage("user", trimmed);
    setConversation((current) =>
      current ? { ...current, messages: [...current.messages, userMessage] } : current,
    );
    setInput("");
    setIsBusy(true);
    setStatusMessage("");
    try {
      const response = await postCrimeSphere<ChatMessage>(
        `/ai-chatbot/conversations/${conversation.id}/messages`,
        { content: trimmed },
      );
      await streamResponse(response);
      await refreshConversations();
    } catch {
      setConversation((current) =>
        current
          ? {
              ...current,
              messages: [
                ...current.messages,
                makeLocalMessage(
                  "assistant",
                  "The chatbot request failed. Check the backend, API key, network, or Groq rate limit and try again.",
                ),
              ],
            }
          : current,
      );
    } finally {
      setIsBusy(false);
      setIsStreaming(false);
      isStreamingRef.current = false;
    }
  };

  const stopGeneration = async () => {
    isStreamingRef.current = false;
    setStreamingMessage(null);
    setIsStreaming(false);
    setIsBusy(false);
    if (conversation) await loadConversation(conversation.id).catch(() => undefined);
  };

  const regenerate = async () => {
    if (!conversation || isBusy) return;
    setIsBusy(true);
    setStatusMessage("");
    try {
      const response = await postCrimeSphere<ChatMessage>(
        `/ai-chatbot/conversations/${conversation.id}/regenerate`,
        {},
      );
      setConversation((current) =>
        current
          ? {
              ...current,
              messages:
                current.messages.at(-1)?.role === "assistant"
                  ? current.messages.slice(0, -1)
                  : current.messages,
            }
          : current,
      );
      await streamResponse(response);
    } catch {
      setStatusMessage("Regeneration failed. Check the backend or Groq configuration.");
    } finally {
      setIsBusy(false);
    }
  };

  const continueResponse = async () => {
    if (!conversation || isBusy) return;
    setIsBusy(true);
    try {
      const response = await postCrimeSphere<ChatMessage>(
        `/ai-chatbot/conversations/${conversation.id}/continue`,
        {},
      );
      await streamResponse(response);
    } catch {
      setStatusMessage("Continue failed. Check the backend or Groq configuration.");
    } finally {
      setIsBusy(false);
    }
  };

  const renameConversation = async () => {
    if (!conversation || !titleDraft.trim()) return;
    try {
      const result = await requestCrimeSphere<Conversation>(
        `/ai-chatbot/conversations/${conversation.id}`,
        {
          method: "PATCH",
          body: JSON.stringify({ title: titleDraft.trim() }),
        },
      );
      setConversation(result);
      setEditingTitle(false);
      await refreshConversations();
    } catch {
      setStatusMessage("Conversation rename failed.");
    }
  };

  const removeConversation = async () => {
    if (!conversation) return;
    try {
      await requestCrimeSphere<void>(`/ai-chatbot/conversations/${conversation.id}`, {
        method: "DELETE",
      });
      const items = await refreshConversations();
      const next = items[0];
      if (next) await loadConversation(next.id);
      else await createConversation();
    } catch {
      setStatusMessage("Conversation deletion failed.");
    }
  };

  const copyResponse = async (content: string) => {
    await navigator.clipboard.writeText(content);
    setStatusMessage("Response copied to clipboard.");
  };

  const exportConversation = async (format: "pdf" | "markdown" | "json") => {
    if (!conversation) return;
    try {
      const result = await fetchCrimeSphere<ExportResponse>(
        `/ai-chatbot/conversations/${conversation.id}/export?format=${format}`,
      );
      if (format === "pdf") {
        downloadTextPdf(`crimesphere-${conversation.id}.pdf`, conversation.title, result.content);
        return;
      }
      const blob = new Blob([result.content], {
        type: format === "json" ? "application/json" : "text/markdown",
      });
      const link = document.createElement("a");
      link.href = URL.createObjectURL(blob);
      link.download = result.filename;
      link.click();
      URL.revokeObjectURL(link.href);
    } catch {
      setStatusMessage("Conversation export failed.");
    }
  };

  const lastAssistant = useMemo(
    () =>
      [...(conversation?.messages ?? [])].reverse().find((message) => message.role === "assistant"),
    [conversation?.messages],
  );

  return (
    <div className="h-[calc(100vh-9rem)] min-h-[640px] flex flex-col">
      <PageHeader
        title="AI Chatbot"
        subtitle="A separate Groq-powered assistant for structured investigator workflows."
        actions={
          <div className="flex items-center gap-2">
            <Badge variant="outline" className="border-primary/40 text-primary">
              {modelStatus?.configured ? modelStatus.model : "Groq key required"}
            </Badge>
            <Button
              variant="outline"
              size="sm"
              onClick={() => void exportConversation("pdf")}
              disabled={!conversation}
            >
              <FileDown className="w-3.5 h-3.5 mr-1.5" /> Export PDF
            </Button>
          </div>
        }
      />

      <div className="grid lg:grid-cols-[280px_1fr] gap-4 flex-1 min-h-0">
        <GlassCard className="flex flex-col p-3 min-h-0">
          <Button
            className="bg-primary text-primary-foreground mb-3"
            onClick={() => void createConversation()}
          >
            <MessageSquarePlus className="w-4 h-4 mr-2" /> New Chat
          </Button>
          <div className="relative mb-3">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-3.5 h-3.5 text-muted-foreground" />
            <Input
              value={conversationSearch}
              onChange={(event) => setConversationSearch(event.target.value)}
              placeholder="Search conversations..."
              className="pl-9 bg-white/5 border-white/10"
            />
          </div>
          <div className="text-[10px] uppercase tracking-wider text-muted-foreground px-2 mb-2">
            Recent history
          </div>
          <div className="space-y-1 overflow-y-auto">
            {conversations.map((item) => (
              <button
                key={item.id}
                type="button"
                onClick={() => void loadConversation(item.id)}
                className={`w-full text-left rounded-lg px-3 py-2.5 transition-colors ${conversation?.id === item.id ? "bg-primary/15 border border-primary/30" : "hover:bg-white/5 border border-transparent"}`}
              >
                <div className="text-xs truncate">{item.title}</div>
                <div className="text-[10px] text-muted-foreground mt-1 flex justify-between">
                  <span>{item.message_count} messages</span>
                  <span>{formatDate(item.updated_at)}</span>
                </div>
              </button>
            ))}
            {!conversations.length && (
              <div className="text-xs text-muted-foreground px-2 py-5">No conversations found.</div>
            )}
          </div>
        </GlassCard>

        <GlassCard className="flex flex-col p-0 overflow-hidden min-h-0">
          <div className="flex items-center justify-between gap-3 px-5 py-3 border-b border-white/10">
            <div className="min-w-0 flex-1">
              {editingTitle ? (
                <div className="flex items-center gap-2">
                  <Input
                    value={titleDraft}
                    onChange={(event) => setTitleDraft(event.target.value)}
                    onKeyDown={(event) => event.key === "Enter" && void renameConversation()}
                    className="h-8 bg-white/5 border-white/10"
                    autoFocus
                  />
                  <Button size="icon" variant="ghost" onClick={() => void renameConversation()}>
                    <Check className="w-4 h-4" />
                  </Button>
                  <Button size="icon" variant="ghost" onClick={() => setEditingTitle(false)}>
                    <X className="w-4 h-4" />
                  </Button>
                </div>
              ) : (
                <button
                  type="button"
                  onClick={() => setEditingTitle(true)}
                  className="flex items-center gap-2 text-sm font-medium hover:text-primary truncate"
                >
                  <span className="truncate">{conversation?.title ?? "AI Chatbot"}</span>
                  <Pencil className="w-3 h-3 shrink-0" />
                </button>
              )}
              <div className="text-[10px] text-muted-foreground mt-1">
                Backend-only Groq integration · never exposes the API key
              </div>
            </div>
            <div className="flex items-center gap-1">
              <Button
                size="icon"
                variant="ghost"
                title="Export Markdown"
                onClick={() => void exportConversation("markdown")}
              >
                <Download className="w-4 h-4" />
              </Button>
              <Button
                size="icon"
                variant="ghost"
                title="Export JSON"
                onClick={() => void exportConversation("json")}
              >
                <FileDown className="w-4 h-4" />
              </Button>
              <Button
                size="icon"
                variant="ghost"
                title="Delete conversation"
                onClick={() => void removeConversation()}
              >
                <Trash2 className="w-4 h-4 text-danger" />
              </Button>
            </div>
          </div>

          <div className="flex-1 overflow-y-auto p-5 space-y-5">
            {isLoading && (
              <div className="text-sm text-muted-foreground animate-pulse">
                Loading conversations...
              </div>
            )}
            {!isLoading && conversation?.messages.length === 0 && (
              <div className="max-w-2xl mx-auto py-10 text-center">
                <div className="w-12 h-12 rounded-2xl bg-primary/15 text-primary grid place-items-center mx-auto mb-4">
                  <Sparkles className="w-6 h-6" />
                </div>
                <h2 className="text-lg font-semibold">Start an investigation</h2>
                <p className="text-sm text-muted-foreground mt-2">
                  Ask for structured analysis, summaries, timelines, trend explanations, or risk
                  assessments.
                </p>
                <div className="grid sm:grid-cols-2 gap-2 mt-6 text-left">
                  {SUGGESTED_PROMPTS.map((prompt) => (
                    <button
                      key={prompt}
                      type="button"
                      onClick={() => void sendMessage(prompt)}
                      className="glass rounded-lg p-3 text-xs hover:border-primary/40 transition-colors"
                    >
                      <Sparkles className="w-3 h-3 inline mr-1 text-primary" />
                      {prompt}
                    </button>
                  ))}
                </div>
              </div>
            )}
            {conversation?.messages.map((message, index) => (
              <MessageCard
                key={`${message.id}-${index}`}
                message={message}
                onCopy={copyResponse}
                onExport={() => void exportConversation("markdown")}
                onRegenerate={message.id === lastAssistant?.id ? regenerate : undefined}
              />
            ))}
            {streamingMessage && (
              <MessageCard message={streamingMessage} onCopy={() => undefined} streaming />
            )}
            {isBusy && !streamingMessage && (
              <div className="flex items-center gap-2 text-xs text-muted-foreground animate-pulse">
                <Bot className="w-4 h-4 text-primary" /> Thinking... Investigating records...
              </div>
            )}
            <div ref={endRef} />
          </div>

          {statusMessage && (
            <div className="px-5 py-2 text-xs text-warning border-t border-white/10">
              {statusMessage}
            </div>
          )}
          <div className="p-3 border-t border-white/10">
            <div className="flex items-center justify-between gap-2 mb-2">
              <div className="flex items-center gap-1">
                {isStreaming ? (
                  <Button size="sm" variant="outline" onClick={() => void stopGeneration()}>
                    <Square className="w-3 h-3 mr-1.5" /> Stop generation
                  </Button>
                ) : (
                  <Button
                    size="sm"
                    variant="outline"
                    disabled={!lastAssistant || isBusy}
                    onClick={() => void continueResponse()}
                  >
                    <Play className="w-3 h-3 mr-1.5" /> Continue
                  </Button>
                )}
                <Button
                  size="sm"
                  variant="ghost"
                  disabled={!lastAssistant || isBusy}
                  onClick={() => void regenerate()}
                >
                  <RotateCcw className="w-3 h-3 mr-1.5" /> Regenerate
                </Button>
              </div>
              <span className="text-[10px] text-muted-foreground">
                Markdown · tables · code blocks supported
              </span>
            </div>
            <div className="flex items-end gap-2">
              <Textarea
                value={input}
                onChange={(event) => setInput(event.target.value)}
                onKeyDown={(event) => {
                  if (event.key === "Enter" && !event.shiftKey) {
                    event.preventDefault();
                    void sendMessage();
                  }
                }}
                placeholder="Ask the AI Chatbot about a case, FIR, trend, network, or investigation..."
                className="min-h-11 max-h-32 resize-y bg-white/5 border-white/10"
              />
              <Button
                onClick={() => void sendMessage()}
                disabled={isBusy || !input.trim()}
                className="h-11 bg-primary text-primary-foreground"
              >
                <Send className="w-4 h-4" />
              </Button>
            </div>
          </div>
        </GlassCard>
      </div>
    </div>
  );
}

function MessageCard({
  message,
  onCopy,
  onExport,
  onRegenerate,
  streaming = false,
}: {
  message: ChatMessage;
  onCopy: (content: string) => void | Promise<void>;
  onExport?: () => void;
  onRegenerate?: () => void;
  streaming?: boolean;
}) {
  const isAssistant = message.role === "assistant";
  return (
    <div className={`flex gap-3 ${isAssistant ? "" : "flex-row-reverse"}`}>
      <div
        className={`w-8 h-8 rounded-lg grid place-items-center shrink-0 ${isAssistant ? "bg-primary/20 text-primary" : "bg-white/10"}`}
      >
        {isAssistant ? <Bot className="w-4 h-4" /> : <User className="w-4 h-4" />}
      </div>
      <div className={`max-w-[88%] ${isAssistant ? "" : "items-end"}`}>
        <div
          className={`rounded-2xl px-4 py-3 text-sm leading-relaxed ${isAssistant ? "glass" : "bg-primary text-primary-foreground"}`}
        >
          {isAssistant ? (
            <MarkdownContent content={message.content} />
          ) : (
            <span>{message.content}</span>
          )}
          {streaming && (
            <span className="inline-block w-1.5 h-4 bg-primary align-middle ml-1 animate-pulse" />
          )}
        </div>
        {isAssistant && !streaming && (
          <div className="flex flex-wrap items-center gap-1.5 mt-2 text-[10px] text-muted-foreground">
            <span>{message.provider ?? "system"}</span>
            {message.model && (
              <>
                <span>·</span>
                <span>{message.model}</span>
              </>
            )}
            {message.response_time_ms !== undefined && (
              <>
                <span>·</span>
                <span>{message.response_time_ms} ms</span>
              </>
            )}
            <span>·</span>
            <span>{formatTime(message.created_at)}</span>
            <Button
              size="sm"
              variant="ghost"
              className="h-6 px-1.5"
              onClick={() => void onCopy(message.content)}
            >
              <Copy className="w-3 h-3 mr-1" /> Copy
            </Button>
            {onExport && (
              <Button size="sm" variant="ghost" className="h-6 px-1.5" onClick={onExport}>
                <Download className="w-3 h-3 mr-1" /> Export
              </Button>
            )}
            {onRegenerate && (
              <Button size="sm" variant="ghost" className="h-6 px-1.5" onClick={onRegenerate}>
                <RotateCcw className="w-3 h-3 mr-1" /> Regenerate
              </Button>
            )}
          </div>
        )}
      </div>
    </div>
  );
}

function MarkdownContent({ content }: { content: string }) {
  const lines = content.split(/\r?\n/);
  const blocks: ReactNode[] = [];
  let index = 0;
  while (index < lines.length) {
    const line = lines[index];
    if (line.startsWith("```")) {
      const language = line.slice(3).trim() || "code";
      const code: string[] = [];
      index += 1;
      while (index < lines.length && !lines[index].startsWith("```")) code.push(lines[index++]);
      index += 1;
      blocks.push(
        <pre
          key={`code-${index}`}
          className="my-2 overflow-x-auto rounded-lg bg-black/30 border border-white/10 p-3 text-xs font-mono"
        >
          <div className="text-[10px] text-primary mb-2">{language}</div>
          <code>{code.join("\n")}</code>
        </pre>,
      );
      continue;
    }
    if (line.startsWith("|") && lines[index + 1]?.includes("---")) {
      const tableLines: string[] = [];
      while (index < lines.length && lines[index].startsWith("|")) tableLines.push(lines[index++]);
      const cells = tableLines.map((tableLine) =>
        tableLine
          .split("|")
          .slice(1, -1)
          .map((cell) => cell.trim()),
      );
      blocks.push(
        <div key={`table-${index}`} className="my-2 overflow-x-auto">
          <table className="w-full text-xs border-collapse">
            <thead>
              <tr>
                {cells[0]?.map((cell) => (
                  <th key={cell} className="border border-white/10 bg-white/5 px-2 py-1 text-left">
                    {cell}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {cells.slice(2).map((row, rowIndex) => (
                <tr key={rowIndex}>
                  {row.map((cell, cellIndex) => (
                    <td
                      key={`${rowIndex}-${cellIndex}`}
                      className="border border-white/10 px-2 py-1 text-muted-foreground"
                    >
                      {cell}
                    </td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        </div>,
      );
      continue;
    }
    const heading = line.match(/^(#{1,3})\s+(.*)$/);
    if (heading) {
      blocks.push(
        <div key={index} className="font-semibold text-foreground mt-3 mb-1">
          {heading[2]}
        </div>,
      );
      index += 1;
      continue;
    }
    if (/^[-*]\s+/.test(line)) {
      blocks.push(
        <div key={index} className="ml-4 list-item">
          {line.replace(/^[-*]\s+/, "")}
        </div>,
      );
      index += 1;
      continue;
    }
    if (/^\d+\.\s+/.test(line)) {
      blocks.push(
        <div key={index} className="ml-4 list-item">
          {line.replace(/^\d+\.\s+/, "")}
        </div>,
      );
      index += 1;
      continue;
    }
    if (!line.trim()) {
      blocks.push(<div key={index} className="h-2" />);
      index += 1;
      continue;
    }
    blocks.push(
      <p key={index} className="whitespace-pre-wrap">
        {line}
      </p>,
    );
    index += 1;
  }
  return <div>{blocks}</div>;
}
