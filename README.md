# DocuChat 🗂️💬

> **Chat with any document using AI — 100% free, runs entirely on your machine.**

DocuChat is an open-source RAG document chatbot. Upload any file and have an intelligent conversation about its contents. Uses **Ollama** for the LLM — no API key, no account, no internet required after setup.

---

## ✨ Features

| Feature | Detail |
|---|---|
| **Multi-file upload** | PDF, DOCX, TXT, MD, CSV, JSON |
| **Smart retrieval** | BM25 ranking — fast, local, zero cost |
| **Source citations** | Every answer shows which chunk it came from |
| **Document filtering** | Pin specific docs to focus the conversation |
| **No API key needed** | Ollama runs the LLM locally on your machine |
| **100% free** | No subscriptions, no usage limits |

---

## 🚀 Quick Start

### Step 1 — Install Ollama

Download from **[ollama.com/download](https://ollama.com/download)** (macOS, Windows, Linux).

### Step 2 — Pull a model & start the server

```bash
ollama pull llama3.2      # ~2 GB, one-time download
ollama serve              # runs on http://localhost:11434
```

### Step 3 — Clone & run

```bash
git clone https://github.com/YOUR_USERNAME/docuchat.git
cd docuchat
npm install
npm run dev
```

Open **http://localhost:3000** — done! No `.env` file needed.

---

## 🛠 Tech Stack

```
Frontend   Next.js 14 · React 18 · TypeScript · Tailwind CSS
LLM        Ollama (llama3.2) — local, free, no key needed
Retrieval  BM25 (local, no embeddings API)
Parsing    pdf-parse · mammoth · native text
```

---

## 📁 Project Structure

```
docuchat/
├── app/
│   ├── api/upload/          File upload + text extraction
│   ├── api/chat/            BM25 retrieval + Ollama call
│   └── api/documents/       List & delete docs
├── components/
│   ├── DocumentSidebar      Drag-and-drop upload + doc list
│   ├── ChatPanel            Chat UI
│   └── MessageBubble        Markdown + source citations
├── lib/
│   ├── store.ts             In-memory document store
│   ├── chunker.ts           600-char overlapping chunks
│   ├── fileParser.ts        PDF/DOCX/text extraction
│   └── retrieval.ts         BM25 scoring engine
└── types/index.ts
```

---

## 🔧 Optional Config (`.env.local`)

```bash
cp .env.example .env.local
```

| Variable | Purpose |
|---|---|
| `OLLAMA_MODEL` | Change model (default: `llama3.2`) |
| `OLLAMA_BASE_URL` | Remote Ollama server |
| `GROQ_API_KEY` | Use Groq cloud instead (free key at console.groq.com) |
| `OPENAI_BASE_URL` | Use LM Studio / Jan / any OpenAI-compatible server |

## 🤖 Recommended Models

| Model | Size | Notes |
|---|---|---|
| `llama3.2` | 2 GB | Default, great all-rounder |
| `llama3.2:1b` | 0.6 GB | Fastest, for low-RAM machines |
| `llama3.1:8b` | 4.7 GB | Smarter, better reasoning |
| `mistral` | 4.1 GB | Great for document analysis |
| `phi3.5` | 2.2 GB | Efficient and capable |

---

## 📄 License

MIT
