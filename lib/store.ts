// lib/store.ts
// Global in-memory store — persists for the lifetime of the Next.js server process.

import { DocumentChunk, StoredDocument } from "@/types";

interface Store {
  documents: Map<string, StoredDocument>;
  chunks: DocumentChunk[];
}

// We attach to globalThis so that hot-reloads in dev don't wipe the store.
const g = globalThis as unknown as { __docuchat_store?: Store };

if (!g.__docuchat_store) {
  g.__docuchat_store = {
    documents: new Map(),
    chunks: [],
  };
}

export const store = g.__docuchat_store;

export function addDocument(doc: StoredDocument, chunks: DocumentChunk[]): void {
  store.documents.set(doc.id, doc);
  store.chunks.push(...chunks);
}

export function deleteDocument(docId: string): boolean {
  const existed = store.documents.has(docId);
  store.documents.delete(docId);
  store.chunks = store.chunks.filter((c) => c.docId !== docId);
  return existed;
}

export function getAllDocuments(): StoredDocument[] {
  return Array.from(store.documents.values()).sort(
    (a, b) => new Date(b.uploadedAt).getTime() - new Date(a.uploadedAt).getTime()
  );
}

export function getChunks(docIds?: string[]): DocumentChunk[] {
  if (!docIds || docIds.length === 0) return store.chunks;
  return store.chunks.filter((c) => docIds.includes(c.docId));
}
