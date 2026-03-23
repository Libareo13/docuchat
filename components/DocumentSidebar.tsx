"use client";
// components/DocumentSidebar.tsx

import { useCallback, useState } from "react";
import { useDropzone } from "react-dropzone";
import {
  FileText, Upload, Trash2, FileCode, FileType,
  ChevronDown, ChevronUp, Loader2, Database, Plus
} from "lucide-react";
import type { StoredDocument } from "@/types";

interface Props {
  documents: StoredDocument[];
  selectedIds: string[];
  onToggleSelect: (id: string) => void;
  onUpload: (doc: StoredDocument) => void;
  onDelete: (id: string) => void;
}

function fileIcon(name: string) {
  const ext = name.split(".").pop()?.toLowerCase();
  if (ext === "pdf") return <FileType className="w-4 h-4 text-red-400" />;
  if (ext === "docx" || ext === "doc") return <FileText className="w-4 h-4 text-blue-400" />;
  if (ext === "json") return <FileCode className="w-4 h-4 text-yellow-400" />;
  return <FileText className="w-4 h-4 text-text-secondary" />;
}

function fileSize(bytes: number) {
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${(bytes / 1024 / 1024).toFixed(1)} MB`;
}

export default function DocumentSidebar({ documents, selectedIds, onToggleSelect, onUpload, onDelete }: Props) {
  const [uploading, setUploading] = useState(false);
  const [uploadError, setUploadError] = useState<string | null>(null);
  const [expanded, setExpanded] = useState<string | null>(null);

  const onDrop = useCallback(async (acceptedFiles: File[]) => {
    for (const file of acceptedFiles) {
      setUploading(true);
      setUploadError(null);
      try {
        const form = new FormData();
        form.append("file", file);
        const res = await fetch("/api/upload", { method: "POST", body: form });
        const data = await res.json();
        if (!data.success) throw new Error(data.error);
        onUpload(data.document);
      } catch (e) {
        setUploadError((e as Error).message);
      } finally {
        setUploading(false);
      }
    }
  }, [onUpload]);

  const { getRootProps, getInputProps, isDragActive } = useDropzone({
    onDrop,
    accept: {
      "application/pdf": [".pdf"],
      "application/vnd.openxmlformats-officedocument.wordprocessingml.document": [".docx"],
      "text/plain": [".txt"],
      "text/markdown": [".md"],
      "text/csv": [".csv"],
      "application/json": [".json"],
    },
    multiple: true,
    disabled: uploading,
  });

  const handleDelete = async (e: React.MouseEvent, id: string) => {
    e.stopPropagation();
    await fetch(`/api/documents?id=${id}`, { method: "DELETE" });
    onDelete(id);
  };

  return (
    <aside className="flex flex-col h-full w-72 bg-bg-surface border-r border-bg-border">
      {/* Header */}
      <div className="flex items-center gap-2 px-4 py-4 border-b border-bg-border">
        <Database className="w-4 h-4 text-accent-cyan" />
        <span className="font-display text-sm font-700 text-text-primary tracking-wide uppercase">
          Documents
        </span>
        <span className="ml-auto font-mono text-xs text-text-muted">
          {documents.length}
        </span>
      </div>

      {/* Drop zone */}
      <div className="p-3 border-b border-bg-border">
        <div
          {...getRootProps()}
          className={`
            flex flex-col items-center justify-center gap-2 p-4 rounded-lg
            border border-dashed border-bg-border cursor-pointer
            transition-all duration-200 hover:border-accent-cyan/50
            hover:bg-accent-cyan/5 group
            ${isDragActive ? "drop-active" : ""}
            ${uploading ? "opacity-60 cursor-not-allowed" : ""}
          `}
        >
          <input {...getInputProps()} />
          {uploading ? (
            <Loader2 className="w-5 h-5 text-accent-cyan animate-spin" />
          ) : (
            <div className="w-8 h-8 rounded-full bg-bg-elevated border border-bg-border flex items-center justify-center group-hover:border-accent-cyan/40 transition-colors">
              <Plus className="w-4 h-4 text-text-secondary group-hover:text-accent-cyan transition-colors" />
            </div>
          )}
          <p className="text-xs text-text-muted text-center">
            {isDragActive
              ? "Drop to upload"
              : uploading
              ? "Processing…"
              : "Drop files or click to upload"}
          </p>
          <p className="text-[10px] text-text-muted/60">
            PDF, DOCX, TXT, MD, CSV, JSON
          </p>
        </div>
        {uploadError && (
          <p className="mt-2 text-xs text-accent-red px-1">{uploadError}</p>
        )}
      </div>

      {/* Document list */}
      <div className="flex-1 overflow-y-auto py-2">
        {documents.length === 0 ? (
          <div className="flex flex-col items-center justify-center h-full gap-3 px-4 text-center">
            <Upload className="w-8 h-8 text-text-muted/40" />
            <p className="text-xs text-text-muted">No documents yet.</p>
            <p className="text-[11px] text-text-muted/60">Upload a file above to start chatting.</p>
          </div>
        ) : (
          documents.map((doc) => {
            const isSelected = selectedIds.includes(doc.id);
            const isExpanded = expanded === doc.id;
            return (
              <div key={doc.id} className="mx-2 mb-1">
                <div
                  onClick={() => onToggleSelect(doc.id)}
                  className={`
                    flex items-start gap-2 p-2.5 rounded-lg cursor-pointer
                    border transition-all duration-150 group
                    ${isSelected
                      ? "border-accent-cyan/30 bg-accent-cyan/5"
                      : "border-transparent hover:border-bg-border hover:bg-bg-elevated"
                    }
                  `}
                >
                  <div className="mt-0.5 flex-shrink-0">
                    {fileIcon(doc.name)}
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="text-xs font-medium text-text-primary truncate">{doc.name}</p>
                    <p className="text-[10px] text-text-muted mt-0.5 font-mono">
                      {fileSize(doc.size)} · {doc.chunkCount} chunks
                    </p>
                  </div>
                  <div className="flex items-center gap-1 flex-shrink-0 opacity-0 group-hover:opacity-100 transition-opacity">
                    <button
                      onClick={(e) => { e.stopPropagation(); setExpanded(isExpanded ? null : doc.id); }}
                      className="p-1 rounded hover:bg-bg-border text-text-muted hover:text-text-secondary transition-colors"
                      title="Preview"
                    >
                      {isExpanded ? <ChevronUp className="w-3 h-3" /> : <ChevronDown className="w-3 h-3" />}
                    </button>
                    <button
                      onClick={(e) => handleDelete(e, doc.id)}
                      className="p-1 rounded hover:bg-red-900/30 text-text-muted hover:text-accent-red transition-colors"
                      title="Delete"
                    >
                      <Trash2 className="w-3 h-3" />
                    </button>
                  </div>
                  {isSelected && (
                    <div className="w-1.5 h-1.5 rounded-full bg-accent-cyan flex-shrink-0 mt-1.5 animate-pulse" />
                  )}
                </div>
                {isExpanded && (
                  <div className="mx-2 mb-1 p-2 bg-bg-base rounded-md border border-bg-border">
                    <p className="text-[10px] font-mono text-text-muted leading-relaxed">
                      {doc.preview}
                    </p>
                  </div>
                )}
              </div>
            );
          })
        )}
      </div>

      {/* Footer hint */}
      {documents.length > 0 && (
        <div className="px-4 py-3 border-t border-bg-border">
          <p className="text-[10px] text-text-muted font-mono">
            {selectedIds.length === 0
              ? "Click docs to filter context"
              : `${selectedIds.length} doc${selectedIds.length > 1 ? "s" : ""} selected`}
          </p>
        </div>
      )}
    </aside>
  );
}
