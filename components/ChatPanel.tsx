"use client";
// components/ChatPanel.tsx

import { useEffect, useRef, useState, KeyboardEvent } from "react";
import { Send, RotateCcw, MessageSquare, Zap } from "lucide-react";
import { v4 as uuidv4 } from "uuid";
import MessageBubble, { TypingIndicator } from "./MessageBubble";
import type { ChatMessage, StoredDocument } from "@/types";

interface Props {
  documents: StoredDocument[];
  selectedIds: string[];
}

const WELCOME_MESSAGES: ChatMessage[] = [
  {
    id: "welcome",
    role: "assistant",
    content: `## Hey, I'm DocuChat 👋

Upload documents in the sidebar and I'll answer any questions about them.

**I can help you:**
- Summarise long documents
- Find specific information instantly
- Compare content across multiple files
- Extract key facts, dates, or figures
- Explain complex concepts in simpler terms

Upload a file to get started!`,
    timestamp: new Date().toISOString(),
    sources: [],
  },
];

export default function ChatPanel({ documents, selectedIds }: Props) {
  const [messages, setMessages] = useState<ChatMessage[]>(WELCOME_MESSAGES);
  const [input, setInput] = useState("");
  const [loading, setLoading] = useState(false);
  const bottomRef = useRef<HTMLDivElement>(null);
  const textareaRef = useRef<HTMLTextAreaElement>(null);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages, loading]);

  const autoResize = () => {
    if (!textareaRef.current) return;
    textareaRef.current.style.height = "auto";
    textareaRef.current.style.height = `${Math.min(textareaRef.current.scrollHeight, 160)}px`;
  };

  const sendMessage = async () => {
    const text = input.trim();
    if (!text || loading) return;

    const userMsg: ChatMessage = {
      id: uuidv4(),
      role: "user",
      content: text,
      timestamp: new Date().toISOString(),
    };

    setMessages((prev) => [...prev, userMsg]);
    setInput("");
    if (textareaRef.current) textareaRef.current.style.height = "auto";
    setLoading(true);

    try {
      const history = messages
        .filter((m) => m.id !== "welcome")
        .map((m) => ({ role: m.role, content: m.content }));

      const res = await fetch("/api/chat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          message: text,
          history,
          documentIds: selectedIds.length > 0 ? selectedIds : undefined,
        }),
      });

      const data = await res.json();

      const assistantMsg: ChatMessage = {
        id: uuidv4(),
        role: "assistant",
        content: data.reply,
        timestamp: new Date().toISOString(),
        sources: data.sources ?? [],
      };

      setMessages((prev) => [...prev, assistantMsg]);
    } catch (err) {
      setMessages((prev) => [
        ...prev,
        {
          id: uuidv4(),
          role: "assistant",
          content: "Sorry, something went wrong. Please try again.",
          timestamp: new Date().toISOString(),
        },
      ]);
    } finally {
      setLoading(false);
    }
  };

  const handleKeyDown = (e: KeyboardEvent<HTMLTextAreaElement>) => {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault();
      sendMessage();
    }
  };

  const resetChat = () => setMessages(WELCOME_MESSAGES);

  const docCount = documents.length;
  const activeCount = selectedIds.length;

  return (
    <div className="flex flex-col h-full flex-1 min-w-0">
      {/* Top bar */}
      <header className="flex items-center gap-3 px-5 py-3.5 border-b border-bg-border bg-bg-surface/80 backdrop-blur-sm">
        <div className="flex items-center gap-2 flex-1 min-w-0">
          <Zap className="w-4 h-4 text-accent-cyan flex-shrink-0" />
          <div className="flex items-center gap-2 font-mono text-xs text-text-muted min-w-0">
            <span className="text-text-secondary">
              {docCount === 0
                ? "No documents loaded"
                : activeCount > 0
                ? `${activeCount} of ${docCount} doc${docCount > 1 ? "s" : ""} active`
                : `${docCount} doc${docCount > 1 ? "s" : ""} (all active)`}
            </span>
            {activeCount > 0 && (
              <>
                <span className="text-text-muted">·</span>
                <span className="truncate text-text-muted max-w-[200px]">
                  {/* show selected doc names */}
                </span>
              </>
            )}
          </div>
          <div
            className={`ml-1 w-1.5 h-1.5 rounded-full flex-shrink-0 ${
              docCount > 0 ? "bg-accent-green animate-pulse" : "bg-text-muted"
            }`}
          />
        </div>
        <button
          onClick={resetChat}
          className="flex items-center gap-1.5 px-2.5 py-1.5 rounded-md text-xs text-text-muted hover:text-text-secondary hover:bg-bg-elevated transition-colors font-mono"
          title="Clear chat"
        >
          <RotateCcw className="w-3 h-3" />
          Clear
        </button>
      </header>

      {/* Messages */}
      <div className="flex-1 overflow-y-auto px-5 py-6 flex flex-col gap-5">
        {messages.map((msg) => (
          <MessageBubble key={msg.id} message={msg} />
        ))}
        {loading && <TypingIndicator />}
        <div ref={bottomRef} />
      </div>

      {/* Input area */}
      <div className="px-4 pb-5 pt-3 border-t border-bg-border bg-bg-surface/50">
        {/* Quick prompts when docs loaded */}
        {docCount > 0 && messages.length <= 1 && (
          <div className="mb-3 flex flex-wrap gap-2">
            {[
              "Summarise all documents",
              "What are the key points?",
              "List important dates",
              "What is this document about?",
            ].map((prompt) => (
              <button
                key={prompt}
                onClick={() => { setInput(prompt); textareaRef.current?.focus(); }}
                className="px-3 py-1.5 text-[11px] rounded-full border border-bg-border text-text-muted hover:border-accent-cyan/40 hover:text-text-secondary transition-all font-mono"
              >
                {prompt}
              </button>
            ))}
          </div>
        )}

        <div className="flex gap-3 items-end">
          <div className="flex-1 relative">
            <textarea
              ref={textareaRef}
              value={input}
              onChange={(e) => { setInput(e.target.value); autoResize(); }}
              onKeyDown={handleKeyDown}
              placeholder={
                docCount === 0
                  ? "Upload a document first…"
                  : "Ask anything about your documents…"
              }
              disabled={loading}
              rows={1}
              className="
                w-full resize-none rounded-xl bg-bg-elevated border border-bg-border
                px-4 py-3 text-sm text-text-primary placeholder:text-text-muted
                focus:outline-none focus:border-accent-cyan/40 focus:ring-1 focus:ring-accent-cyan/20
                disabled:opacity-50 transition-all leading-relaxed
                font-sans
              "
              style={{ minHeight: "48px" }}
            />
          </div>
          <button
            onClick={sendMessage}
            disabled={!input.trim() || loading}
            className="
              w-11 h-11 flex items-center justify-center rounded-xl flex-shrink-0
              bg-accent-cyan text-bg-base font-bold
              disabled:opacity-30 disabled:cursor-not-allowed
              hover:bg-accent-cyan-dim active:scale-95
              transition-all duration-150 glow-cyan
            "
          >
            <Send className="w-4 h-4" />
          </button>
        </div>
        <p className="mt-2 text-[10px] text-text-muted font-mono text-center">
          Powered by Ollama (local) · Enter to send · Shift+Enter for new line
        </p>
      </div>
    </div>
  );
}
