// lib/retrieval.ts
// BM25-lite retrieval — fully local, zero API calls, zero cost.

import { DocumentChunk, SourceChunk } from "@/types";
import { StoredDocument } from "@/types";

// ── Tokenisation ─────────────────────────────────────────────────────────────

const STOP_WORDS = new Set([
  "a","an","the","is","it","in","on","at","to","of","and","or","but","not",
  "are","was","were","be","been","being","have","has","had","do","does","did",
  "will","would","could","should","may","might","shall","can","need","dare",
  "ought","used","with","for","from","by","as","this","that","these","those",
  "i","you","he","she","we","they","me","him","her","us","them","my","your",
  "his","its","our","their","what","which","who","whom","when","where","why","how",
]);

export function tokenize(text: string): string[] {
  return text
    .toLowerCase()
    .replace(/[^a-z0-9\s'-]/g, " ")
    .split(/\s+/)
    .filter((t) => t.length > 2 && !STOP_WORDS.has(t));
}

// ── Term Frequency ────────────────────────────────────────────────────────────

export function buildTermFrequency(text: string): Record<string, number> {
  const tokens = tokenize(text);
  const tf: Record<string, number> = {};
  for (const t of tokens) tf[t] = (tf[t] ?? 0) + 1;
  return tf;
}

// ── BM25-lite Scoring ─────────────────────────────────────────────────────────

const K1 = 1.5;
const B  = 0.75;

function bm25Score(
  queryTokens: string[],
  chunkTF: Record<string, number>,
  chunkLen: number,
  avgLen: number,
  idf: Record<string, number>
): number {
  let score = 0;
  for (const term of queryTokens) {
    const tf = chunkTF[term] ?? 0;
    if (tf === 0) continue;
    const idfVal = idf[term] ?? 0;
    const num = tf * (K1 + 1);
    const den = tf + K1 * (1 - B + B * (chunkLen / avgLen));
    score += idfVal * (num / den);
  }
  return score;
}

function buildIDF(
  queryTokens: string[],
  chunks: DocumentChunk[]
): Record<string, number> {
  const N = chunks.length;
  const idf: Record<string, number> = {};
  for (const term of queryTokens) {
    const df = chunks.filter((c) => (c.tokens[term] ?? 0) > 0).length;
    idf[term] = Math.log((N - df + 0.5) / (df + 0.5) + 1);
  }
  return idf;
}

// ── Public API ────────────────────────────────────────────────────────────────

export function retrieve(
  query: string,
  chunks: DocumentChunk[],
  documents: Map<string, StoredDocument>,
  topK = 5
): SourceChunk[] {
  if (chunks.length === 0) return [];

  const queryTokens = tokenize(query);
  if (queryTokens.length === 0) return [];

  const avgLen =
    chunks.reduce((s, c) => s + Object.values(c.tokens).reduce((a, b) => a + b, 0), 0) /
    chunks.length;

  const idf = buildIDF(queryTokens, chunks);

  const scored = chunks.map((chunk) => {
    const chunkLen = Object.values(chunk.tokens).reduce((a, b) => a + b, 0);
    const score = bm25Score(queryTokens, chunk.tokens, chunkLen, avgLen, idf);
    return { chunk, score };
  });

  return scored
    .filter((s) => s.score > 0)
    .sort((a, b) => b.score - a.score)
    .slice(0, topK)
    .map(({ chunk, score }) => ({
      docName: documents.get(chunk.docId)?.name ?? "Unknown",
      content: chunk.content,
      score: Math.round(score * 100) / 100,
    }));
}
