"use client";
// app/page.tsx

import { useEffect, useState } from "react";
import DocumentSidebar from "@/components/DocumentSidebar";
import ChatPanel from "@/components/ChatPanel";
import type { StoredDocument } from "@/types";
import { FileText, Github, Zap } from "lucide-react";

export default function Home() {
  const [documents, setDocuments] = useState<StoredDocument[]>([]);
  const [selectedIds, setSelectedIds] = useState<string[]>([]);

  // Load documents from server on mount
  useEffect(() => {
    fetch("/api/documents")
      .then((r) => r.json())
      .then((data) => setDocuments(data.documents ?? []));
  }, []);

  const handleUpload = (doc: StoredDocument) => {
    setDocuments((prev) => [doc, ...prev]);
  };

  const handleDelete = (id: string) => {
    setDocuments((prev) => prev.filter((d) => d.id !== id));
    setSelectedIds((prev) => prev.filter((sid) => sid !== id));
  };

  const handleToggleSelect = (id: string) => {
    setSelectedIds((prev) =>
      prev.includes(id) ? prev.filter((sid) => sid !== id) : [...prev, id]
    );
  };

  return (
    <div
      className="flex flex-col h-screen overflow-hidden"
      style={{ background: "var(--bg-base)" }}
    >
      {/* ── Top nav ─────────────────────────────────────────────────── */}
      <nav
        className="flex items-center gap-3 px-5 py-3 border-b border-bg-border flex-shrink-0"
        style={{ background: "var(--bg-surface)" }}
      >
        {/* Logo */}
        <div className="flex items-center gap-2.5">
          <div className="w-7 h-7 rounded-lg bg-accent-cyan/15 border border-accent-cyan/30 flex items-center justify-center">
            <FileText className="w-3.5 h-3.5 text-accent-cyan" />
          </div>
          <span
            className="text-base font-bold tracking-tight"
            style={{ fontFamily: "'Syne', system-ui, sans-serif", color: "var(--text-primary)" }}
          >
            Docu<span style={{ color: "var(--accent-cyan)" }}>Chat</span>
          </span>
        </div>

        <div className="flex items-center gap-1.5 ml-4">
          <span
            className="px-2 py-0.5 rounded-full text-[10px] font-mono border"
            style={{
              background: "rgba(0,212,255,0.07)",
              borderColor: "rgba(0,212,255,0.2)",
              color: "var(--accent-cyan)",
            }}
          >
            RAG · BM25
          </span>
          <span
            className="px-2 py-0.5 rounded-full text-[10px] font-mono border"
            style={{
              background: "rgba(16,185,129,0.07)",
              borderColor: "rgba(16,185,129,0.2)",
              color: "var(--accent-green)",
            }}
          >
            Ollama · local
          </span>
        </div>

        <div className="ml-auto flex items-center gap-3">
          <div className="flex items-center gap-1.5">
            <Zap className="w-3 h-3 text-accent-green" />
            <span className="text-[11px] font-mono" style={{ color: "var(--text-muted)" }}>
              100% free
            </span>
          </div>
          <a
            href="https://github.com"
            target="_blank"
            rel="noopener noreferrer"
            className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg border text-xs font-mono transition-colors"
            style={{
              borderColor: "var(--bg-border)",
              color: "var(--text-muted)",
            }}
            onMouseEnter={(e) => {
              (e.currentTarget as HTMLElement).style.color = "var(--text-secondary)";
              (e.currentTarget as HTMLElement).style.borderColor = "var(--text-muted)";
            }}
            onMouseLeave={(e) => {
              (e.currentTarget as HTMLElement).style.color = "var(--text-muted)";
              (e.currentTarget as HTMLElement).style.borderColor = "var(--bg-border)";
            }}
          >
            <Github className="w-3.5 h-3.5" />
            GitHub
          </a>
        </div>
      </nav>

      {/* ── Main layout ─────────────────────────────────────────────── */}
      <div className="flex flex-1 overflow-hidden">
        <DocumentSidebar
          documents={documents}
          selectedIds={selectedIds}
          onToggleSelect={handleToggleSelect}
          onUpload={handleUpload}
          onDelete={handleDelete}
        />
        <ChatPanel documents={documents} selectedIds={selectedIds} />
      </div>
    </div>
  );
}
