// app/api/chat/route.ts
// Uses Ollama (local, free, no key needed) by default.
// Set GROQ_API_KEY in .env.local to use Groq instead.
// Set OPENAI_BASE_URL to use LM Studio / Jan / any OpenAI-compatible server.

import { NextRequest, NextResponse } from "next/server";
import { retrieve } from "@/lib/retrieval";
import { getChunks, store } from "@/lib/store";
import type { ChatRequest, ChatResponse } from "@/types";

const SYSTEM_PROMPT = `You are DocuChat, an expert document assistant.
Your job is to answer questions accurately based on the provided document excerpts.

Rules:
- Base your answers strictly on the provided context excerpts.
- If the context does not contain enough information, say so honestly.
- Quote or reference specific parts of the documents when useful.
- Be concise, clear, and helpful.
- Format answers with markdown when it improves readability.
- Always cite which document a piece of information came from when relevant.`;

// ── Provider: Ollama (default — free, local, no key needed) ─────────────────

async function callOllama(messages: { role: string; content: string }[]): Promise<string> {
  const model = process.env.OLLAMA_MODEL ?? "llama3.2";
  const baseUrl = process.env.OLLAMA_BASE_URL ?? "http://localhost:11434";

  const res = await fetch(`${baseUrl}/api/chat`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ model, messages, stream: false }),
  });

  if (!res.ok) {
    const body = await res.text();
    throw new Error(`Ollama error ${res.status}: ${body}`);
  }

  const data = await res.json();
  return data.message?.content ?? "";
}

// ── Provider: Groq (optional — set GROQ_API_KEY) ────────────────────────────

async function callGroq(messages: { role: string; content: string }[]): Promise<string> {
  const res = await fetch("https://api.groq.com/openai/v1/chat/completions", {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${process.env.GROQ_API_KEY}`,
    },
    body: JSON.stringify({
      model: process.env.GROQ_MODEL ?? "llama-3.3-70b-versatile",
      messages,
      max_tokens: 1024,
      temperature: 0.3,
    }),
  });
  if (!res.ok) throw new Error(`Groq error ${res.status}: ${await res.text()}`);
  const data = await res.json();
  return data.choices?.[0]?.message?.content ?? "";
}

// ── Provider: OpenAI-compatible (optional — set OPENAI_BASE_URL) ─────────────
// Works with LM Studio, Jan, text-generation-webui, OpenRouter, etc.

async function callOpenAICompatible(messages: { role: string; content: string }[]): Promise<string> {
  const OpenAI = (await import("openai")).default;
  const client = new OpenAI({
    baseURL: process.env.OPENAI_BASE_URL,
    apiKey: process.env.OPENAI_API_KEY ?? "local",
  });
  const res = await client.chat.completions.create({
    model: process.env.OPENAI_MODEL ?? "local-model",
    messages: messages as Parameters<typeof client.chat.completions.create>[0]["messages"],
    max_tokens: 1024,
    temperature: 0.3,
  });
  return res.choices[0]?.message?.content ?? "";
}

// ── Router: picks provider based on env vars ─────────────────────────────────

async function getLLMReply(messages: { role: string; content: string }[]): Promise<string> {
  if (process.env.GROQ_API_KEY) return callGroq(messages);
  if (process.env.OPENAI_BASE_URL) return callOpenAICompatible(messages);
  return callOllama(messages); // default
}

// ── Route handler ────────────────────────────────────────────────────────────

export async function POST(req: NextRequest): Promise<NextResponse<ChatResponse>> {
  try {
    const body: ChatRequest = await req.json();
    const { message, history = [], documentIds } = body;

    if (!message?.trim()) {
      return NextResponse.json({ reply: "Please provide a message.", sources: [] }, { status: 400 });
    }

    const chunks = getChunks(documentIds);
    const sources = retrieve(message, chunks, store.documents, 5);

    const contextBlock =
      sources.length > 0
        ? sources
            .map((s, i) => `--- Excerpt ${i + 1} from "${s.docName}" ---\n${s.content}`)
            .join("\n\n")
        : "No documents have been uploaded yet, or no relevant excerpts were found.";

    const messages = [
      { role: "system", content: SYSTEM_PROMPT },
      ...history.slice(-8).map((m) => ({ role: m.role, content: m.content })),
      {
        role: "user",
        content: `Context from documents:\n\n${contextBlock}\n\n---\n\nQuestion: ${message}`,
      },
    ];

    const reply = await getLLMReply(messages);
    return NextResponse.json({ reply: reply || "Sorry, I could not generate a response.", sources });
  } catch (err) {
    console.error("[chat]", err);
    const msg = err instanceof Error ? err.message : "Unknown error";

    // Friendly Ollama-specific errors
    let friendlyMsg = `Error: ${msg}`;
    if (msg.includes("ECONNREFUSED") || msg.includes("fetch failed")) {
      friendlyMsg = `⚠️ **Cannot reach Ollama.**\n\nMake sure Ollama is running:\n\`\`\`\nollama serve\n\`\`\`\nAnd that you've pulled a model:\n\`\`\`\nollama pull llama3.2\n\`\`\``;
    } else if (msg.includes("model") && msg.toLowerCase().includes("not found")) {
      friendlyMsg = `⚠️ **Model not found.**\n\nRun:\n\`\`\`\nollama pull llama3.2\n\`\`\``;
    }

    return NextResponse.json({ reply: friendlyMsg, sources: [] }, { status: 500 });
  }
}
