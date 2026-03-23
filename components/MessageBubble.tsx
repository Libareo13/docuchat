"use client";
// components/MessageBubble.tsx

import ReactMarkdown from "react-markdown";
import remarkGfm from "remark-gfm";
import { Bot, User, ChevronDown, ChevronUp } from "lucide-react";
import { useState } from "react";
import type { ChatMessage } from "@/types";

interface Props {
  message: ChatMessage;
}

export default function MessageBubble({ message }: Props) {
  const [showSources, setShowSources] = useState(false);
  const isUser = message.role === "user";
  const hasSources = message.sources && message.sources.length > 0;

  return (
    <div className={`flex gap-3 animate-fade-in ${isUser ? "flex-row-reverse" : "flex-row"}`}>
      {/* Avatar */}
      <div
        className={`
          flex-shrink-0 w-7 h-7 rounded-full flex items-center justify-center mt-0.5
          ${isUser
            ? "bg-accent-amber/15 border border-accent-amber/30"
            : "bg-accent-cyan/10 border border-accent-cyan/25"
          }
        `}
      >
        {isUser
          ? <User className="w-3.5 h-3.5 text-accent-amber" />
          : <Bot className="w-3.5 h-3.5 text-accent-cyan" />
        }
      </div>

      {/* Bubble */}
      <div className={`flex flex-col gap-1 max-w-[82%] ${isUser ? "items-end" : "items-start"}`}>
        <div
          className={`
            px-4 py-3 rounded-2xl text-sm
            ${isUser
              ? "bg-accent-amber/10 border border-accent-amber/20 text-text-primary rounded-tr-sm"
              : "bg-bg-elevated border border-bg-border text-text-primary rounded-tl-sm"
            }
          `}
        >
          {isUser ? (
            <p className="whitespace-pre-wrap leading-relaxed">{message.content}</p>
          ) : (
            <div className="prose-chat">
              <ReactMarkdown remarkPlugins={[remarkGfm]}>
                {message.content}
              </ReactMarkdown>
            </div>
          )}
        </div>

        {/* Sources */}
        {hasSources && (
          <div className="w-full">
            <button
              onClick={() => setShowSources((v) => !v)}
              className="flex items-center gap-1.5 text-[10px] text-text-muted hover:text-accent-cyan transition-colors font-mono px-1"
            >
              {showSources ? <ChevronUp className="w-3 h-3" /> : <ChevronDown className="w-3 h-3" />}
              {message.sources!.length} source{message.sources!.length > 1 ? "s" : ""} used
            </button>
            {showSources && (
              <div className="mt-1 flex flex-col gap-1">
                {message.sources!.map((s, i) => (
                  <div
                    key={i}
                    className="px-3 py-2 bg-bg-base rounded-lg border border-bg-border text-[10px] font-mono"
                  >
                    <p className="text-accent-cyan mb-1 truncate">
                      {i + 1}. {s.docName}
                      <span className="ml-2 text-text-muted">score: {s.score}</span>
                    </p>
                    <p className="text-text-muted leading-relaxed line-clamp-3">{s.content}</p>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}

        {/* Timestamp */}
        <p className="text-[9px] text-text-muted font-mono px-1">
          {new Date(message.timestamp).toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" })}
        </p>
      </div>
    </div>
  );
}

// Typing indicator
export function TypingIndicator() {
  return (
    <div className="flex gap-3 animate-fade-in">
      <div className="w-7 h-7 rounded-full flex items-center justify-center bg-accent-cyan/10 border border-accent-cyan/25 flex-shrink-0">
        <Bot className="w-3.5 h-3.5 text-accent-cyan" />
      </div>
      <div className="px-4 py-3 bg-bg-elevated border border-bg-border rounded-2xl rounded-tl-sm">
        <div className="flex items-center gap-1.5">
          <div className="w-1.5 h-1.5 rounded-full bg-accent-cyan/50 animate-bounce [animation-delay:0ms]" />
          <div className="w-1.5 h-1.5 rounded-full bg-accent-cyan/50 animate-bounce [animation-delay:150ms]" />
          <div className="w-1.5 h-1.5 rounded-full bg-accent-cyan/50 animate-bounce [animation-delay:300ms]" />
        </div>
      </div>
    </div>
  );
}
