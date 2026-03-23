// lib/chunker.ts
// Splits document text into overlapping chunks for retrieval.

const CHUNK_SIZE = 600;   // characters
const OVERLAP    = 100;   // characters of overlap between chunks

export function chunkText(text: string): string[] {
  // Normalise whitespace
  const clean = text.replace(/\r\n/g, "\n").replace(/\n{3,}/g, "\n\n").trim();

  if (clean.length <= CHUNK_SIZE) return [clean];

  const chunks: string[] = [];
  let start = 0;

  while (start < clean.length) {
    let end = start + CHUNK_SIZE;

    // Try to break at a sentence boundary
    if (end < clean.length) {
      const boundary = findBreak(clean, end);
      end = boundary;
    } else {
      end = clean.length;
    }

    const chunk = clean.slice(start, end).trim();
    if (chunk.length > 0) chunks.push(chunk);

    start = end - OVERLAP;
    if (start < 0) start = 0;

    // Avoid infinite loop on very short repeated content
    if (end === clean.length) break;
  }

  return chunks;
}

function findBreak(text: string, pos: number): number {
  // Search backwards for '. ', '? ', '! ', '\n'
  for (let i = pos; i > pos - 200; i--) {
    if (i < 0) break;
    const ch = text[i];
    if ((ch === "." || ch === "?" || ch === "!") && text[i + 1] === " ") {
      return i + 1;
    }
    if (ch === "\n") return i + 1;
  }
  // Fallback: break at a space
  for (let i = pos; i > pos - 100; i--) {
    if (i < 0) break;
    if (text[i] === " ") return i + 1;
  }
  return pos;
}
