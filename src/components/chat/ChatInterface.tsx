"use client";

import { FormEvent, ReactNode, useEffect, useRef, useState } from "react";

interface Message {
  id: string;
  role: "assistant" | "user";
  content: string;
  createdAt: string;
  pending?: boolean;
}

const STORAGE_KEY = "ai-business-agent:chat-history-v1";

const welcomeMessage: Message = {
  id: "welcome",
  role: "assistant",
  content:
    "Hello! I’m your conversational assistant. Ask me anything, and I’ll respond with a polished, human-friendly answer.",
  createdAt: new Date().toISOString(),
};

function createId() {
  return `${Date.now()}-${Math.random().toString(36).slice(2, 8)}`;
}

function formatTimestamp(iso: string) {
  return new Date(iso).toLocaleTimeString([], {
    hour: "numeric",
    minute: "2-digit",
  });
}

function buildReply(input: string) {
  const trimmed = input.trim();
  const topic = trimmed || "your request";

  return `Absolutely — I can help with ${topic}.

Here’s a concise way to move forward:
- Clarify the goal in one sentence
- Outline the next best action
- Share the expected outcome

If you want, I can also turn this into a more formal, warm, or executive-style response.`;
}

function renderInlineMarkdown(text: string) {
  const parts = text.split(/(\*\*[^*]+\*\*|\*[^*]+\*|`[^`]+`)/g).filter(Boolean);

  return parts.map((part, index) => {
    if (/^\*\*.+\*\*$/.test(part)) {
      return <strong key={`${part}-${index}`}>{part.slice(2, -2)}</strong>;
    }
    if (/^\*.+\*$/.test(part)) {
      return <em key={`${part}-${index}`}>{part.slice(1, -1)}</em>;
    }
    if (/^`.+`$/.test(part)) {
      return (
        <code key={`${part}-${index}`} className="rounded bg-slate-800 px-1.5 py-0.5 text-[11px] text-emerald-300">
          {part.slice(1, -1)}
        </code>
      );
    }

    return <span key={`${part}-${index}`}>{part}</span>;
  });
}

function renderMarkdownBlocks(text: string) {
  const lines = text.split("\n");
  const blocks: ReactNode[] = [];
  let index = 0;

  while (index < lines.length) {
    const line = lines[index];

    if (!line.trim()) {
      index += 1;
      continue;
    }

    if (line.startsWith("```")) {
      const language = line.slice(3).trim();
      const codeLines: string[] = [];
      index += 1;

      while (index < lines.length && !lines[index].startsWith("```")) {
        codeLines.push(lines[index]);
        index += 1;
      }

      if (index < lines.length) {
        index += 1;
      }

      blocks.push(
        <pre key={`code-${index}`} className="overflow-x-auto rounded-lg border border-slate-800 bg-slate-950/80 p-3 text-[11px] leading-6 text-emerald-300">
          <code className={language ? `language-${language}` : undefined}>{codeLines.join("\n")}</code>
        </pre>
      );
      continue;
    }

    if (line.startsWith("- ")) {
      const items: string[] = [];
      while (index < lines.length && lines[index].startsWith("- ")) {
        items.push(lines[index].slice(2));
        index += 1;
      }

      blocks.push(
        <ul key={`list-${index}`} className="list-disc space-y-1 pl-5 text-sm leading-7 text-slate-200">
          {items.map((item, itemIndex) => (
            <li key={`${item}-${itemIndex}`}>{renderInlineMarkdown(item)}</li>
          ))}
        </ul>
      );
      continue;
    }

    const paragraphLines: string[] = [];
    while (index < lines.length && lines[index].trim() && !lines[index].startsWith("- ") && !lines[index].startsWith("```")) {
      paragraphLines.push(lines[index].trim());
      index += 1;
    }

    if (paragraphLines.length > 0) {
      blocks.push(
        <p key={`paragraph-${index}`} className="text-sm leading-7 text-slate-200">
          {renderInlineMarkdown(paragraphLines.join(" "))}
        </p>
      );
    }
  }

  return blocks;
}

export function ChatInterface() {
  const [messages, setMessages] = useState<Message[]>(() => {
    if (typeof window === "undefined") {
      return [welcomeMessage];
    }

    try {
      const saved = window.localStorage.getItem(STORAGE_KEY);
      if (!saved) {
        return [welcomeMessage];
      }

      const parsed = JSON.parse(saved) as Message[];
      return parsed.length > 0 ? parsed : [welcomeMessage];
    } catch {
      return [welcomeMessage];
    }
  });
  const [draft, setDraft] = useState("");
  const [isStreaming, setIsStreaming] = useState(false);
  const [copiedMessageId, setCopiedMessageId] = useState<string | null>(null);
  const bottomRef = useRef<HTMLDivElement | null>(null);
  const intervalRef = useRef<number | null>(null);

  useEffect(() => {
    if (typeof window !== "undefined") {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(messages));
    }
  }, [messages]);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages, isStreaming]);

  useEffect(() => {
    return () => {
      if (intervalRef.current) {
        window.clearInterval(intervalRef.current);
      }
    };
  }, []);

  const handleSubmit = (event: FormEvent) => {
    event.preventDefault();
    const trimmed = draft.trim();
    if (!trimmed || isStreaming) {
      return;
    }

    const userMessage: Message = {
      id: createId(),
      role: "user",
      content: trimmed,
      createdAt: new Date().toISOString(),
    };

    const assistantMessage: Message = {
      id: createId(),
      role: "assistant",
      content: "",
      createdAt: new Date().toISOString(),
      pending: true,
    };

    setMessages((previous) => [...previous, userMessage, assistantMessage]);
    setDraft("");
    setIsStreaming(true);

    const reply = buildReply(trimmed);
    let current = "";
    let index = 0;

    if (intervalRef.current) {
      window.clearInterval(intervalRef.current);
    }

    intervalRef.current = window.setInterval(() => {
      if (index >= reply.length) {
        if (intervalRef.current) {
          window.clearInterval(intervalRef.current);
          intervalRef.current = null;
        }
        setIsStreaming(false);
        return;
      }

      current += reply[index];
      index += 1;

      setMessages((previous) =>
        previous.map((message) =>
          message.id === assistantMessage.id
            ? { ...message, content: current, pending: false }
            : message
        )
      );
    }, 18);
  };

  const handleCopy = async (content: string, messageId: string) => {
    try {
      await navigator.clipboard.writeText(content);
      setCopiedMessageId(messageId);
      window.setTimeout(() => setCopiedMessageId(null), 1400);
    } catch {
      // Ignore clipboard failures gracefully.
    }
  };

  const clearChat = () => {
    setMessages([welcomeMessage]);
    setDraft("");
    setIsStreaming(false);
    if (intervalRef.current) {
      window.clearInterval(intervalRef.current);
      intervalRef.current = null;
    }
  };

  return (
    <div className="min-h-screen bg-[radial-gradient(circle_at_top,_rgba(59,130,246,0.16),_transparent_38%),linear-gradient(135deg,_#020617_0%,_#0f172a_100%)] px-4 py-6 text-slate-100 sm:px-6 lg:px-8">
      <div className="mx-auto flex max-w-6xl flex-col gap-4">
        <header className="rounded-3xl border border-white/10 bg-slate-900/70 px-5 py-4 shadow-2xl shadow-black/30 backdrop-blur-xl">
          <div className="flex flex-col gap-3 md:flex-row md:items-center md:justify-between">
            <div>
              <div className="flex items-center gap-3">
                <div className="flex h-11 w-11 items-center justify-center rounded-2xl bg-gradient-to-br from-cyan-500 via-blue-600 to-violet-600 font-semibold text-white shadow-lg shadow-blue-500/20">
                  AI
                </div>
                <div>
                  <h1 className="text-xl font-semibold tracking-tight text-white">
                    Conversational Interface
                  </h1>
                  <p className="text-sm text-slate-400">
                    Streaming replies, rich formatting, and persistent history.
                  </p>
                </div>
              </div>
            </div>
            <button
              onClick={clearChat}
              className="rounded-full border border-slate-700 px-3 py-1.5 text-sm font-medium text-slate-300 transition hover:border-slate-500 hover:text-white"
            >
              Clear chat
            </button>
          </div>
        </header>

        <main className="grid gap-4 lg:grid-cols-[1.35fr_0.65fr]">
          <section className="flex min-h-[640px] flex-col overflow-hidden rounded-3xl border border-white/10 bg-slate-900/70 shadow-2xl shadow-black/30 backdrop-blur-xl">
            <div className="flex-1 overflow-y-auto px-4 py-4 sm:px-6">
              <div className="mx-auto flex max-w-3xl flex-col gap-3">
                {messages.map((message) => {
                  const isAssistant = message.role === "assistant";
                  const isPending = Boolean(message.pending);

                  return (
                    <div
                      key={message.id}
                      className={`flex ${isAssistant ? "justify-start" : "justify-end"}`}
                    >
                      <div
                        className={`max-w-[90%] rounded-2xl border px-4 py-3 shadow-sm sm:max-w-[80%] ${
                          isAssistant
                            ? "border-slate-800 bg-slate-950/70"
                            : "border-cyan-500/30 bg-cyan-500/10"
                        }`}
                      >
                        <div className="mb-2 flex items-center justify-between gap-3">
                          <span className={`text-[11px] font-semibold uppercase tracking-[0.24em] ${isAssistant ? "text-slate-400" : "text-cyan-300"}`}>
                            {isAssistant ? "Assistant" : "You"}
                          </span>
                          <span className="text-[11px] text-slate-500">{formatTimestamp(message.createdAt)}</span>
                        </div>

                        {isAssistant && isPending && !message.content.trim() ? (
                          <div className="flex items-center gap-2 text-sm text-slate-400">
                            <span className="inline-flex gap-1">
                              <span className="h-2 w-2 animate-bounce rounded-full bg-slate-400 [animation-delay:-0.2s]" />
                              <span className="h-2 w-2 animate-bounce rounded-full bg-slate-400 [animation-delay:-0.1s]" />
                              <span className="h-2 w-2 animate-bounce rounded-full bg-slate-400" />
                            </span>
                            <span>Typing…</span>
                          </div>
                        ) : (
                          <div className="space-y-2 text-sm leading-7 text-slate-200">
                            {renderMarkdownBlocks(message.content)}
                          </div>
                        )}

                        {isAssistant && message.content.trim() ? (
                          <div className="mt-3 flex justify-end">
                            <button
                              onClick={() => handleCopy(message.content, message.id)}
                              className="rounded-full border border-slate-700 px-2.5 py-1 text-[11px] font-medium text-slate-400 transition hover:border-slate-500 hover:text-white"
                            >
                              {copiedMessageId === message.id ? "Copied" : "Copy response"}
                            </button>
                          </div>
                        ) : null}
                      </div>
                    </div>
                  );
                })}
                <div ref={bottomRef} />
              </div>
            </div>

            <form onSubmit={handleSubmit} className="border-t border-white/10 bg-slate-950/60 p-4 sm:p-5">
              <div className="mx-auto flex max-w-3xl flex-col gap-3">
                <textarea
                  value={draft}
                  onChange={(event) => setDraft(event.target.value)}
                  onKeyDown={(event) => {
                    if (event.key === "Enter" && !event.shiftKey) {
                      event.preventDefault();
                      handleSubmit(event);
                    }
                  }}
                  placeholder="Write your message..."
                  rows={3}
                  className="w-full resize-none rounded-2xl border border-slate-700 bg-slate-900/90 px-4 py-3 text-sm text-white outline-none transition focus:border-cyan-500"
                />
                <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                  <p className="text-xs text-slate-500">
                    Press Enter to send • Shift + Enter for a new line
                  </p>
                  <button
                    type="submit"
                    disabled={isStreaming || !draft.trim()}
                    className="rounded-full bg-gradient-to-r from-cyan-500 to-blue-600 px-4 py-2 text-sm font-semibold text-white transition hover:opacity-90 disabled:cursor-not-allowed disabled:opacity-50"
                  >
                    {isStreaming ? "Responding…" : "Send message"}
                  </button>
                </div>
              </div>
            </form>
          </section>

          <aside className="flex flex-col gap-4">
            <div className="rounded-3xl border border-white/10 bg-slate-900/70 p-5 shadow-2xl shadow-black/30 backdrop-blur-xl">
              <h2 className="text-lg font-semibold text-white">What this experience includes</h2>
              <ul className="mt-3 space-y-2 text-sm text-slate-400">
                <li>• Streaming responses with a typing animation</li>
                <li>• Message history saved locally</li>
                <li>• Markdown support for bold, lists, and code</li>
                <li>• Copy response action for each answer</li>
                <li>• Auto-scroll and responsive layout</li>
              </ul>
            </div>

            <div className="rounded-3xl border border-white/10 bg-slate-900/70 p-5 shadow-2xl shadow-black/30 backdrop-blur-xl">
              <h3 className="text-sm font-semibold uppercase tracking-[0.24em] text-slate-400">
                Try a prompt
              </h3>
              <div className="mt-3 flex flex-wrap gap-2">
                {[
                  "Summarize this idea",
                  "Draft a polished reply",
                  "Help me structure a plan",
                ].map((suggestion) => (
                  <button
                    key={suggestion}
                    onClick={() => setDraft(suggestion)}
                    className="rounded-full border border-slate-700 px-3 py-2 text-sm text-slate-300 transition hover:border-cyan-500 hover:text-white"
                  >
                    {suggestion}
                  </button>
                ))}
              </div>
            </div>
          </aside>
        </main>
      </div>
    </div>
  );
}
