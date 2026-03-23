// types/index.ts

export interface DocumentChunk {
  id: string;
  docId: string;
  content: string;
  index: number;
  tokens: Record<string, number>; // TF-IDF term frequencies
}

export interface StoredDocument {
  id: string;
  name: string;
  type: string;
  size: number;
  uploadedAt: string;
  chunkCount: number;
  preview: string;
}

export interface ChatMessage {
  id: string;
  role: "user" | "assistant" | "system";
  content: string;
  timestamp: string;
  sources?: SourceChunk[];
}

export interface SourceChunk {
  docName: string;
  content: string;
  score: number;
}

export interface UploadResponse {
  success: boolean;
  document?: StoredDocument;
  error?: string;
}

export interface ChatRequest {
  message: string;
  history: Pick<ChatMessage, "role" | "content">[];
  documentIds?: string[]; // filter to specific docs; empty = all docs
}

export interface ChatResponse {
  reply: string;
  sources: SourceChunk[];
}
