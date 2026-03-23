// app/api/upload/route.ts
import { NextRequest, NextResponse } from "next/server";
import { v4 as uuidv4 } from "uuid";
import { extractText } from "@/lib/fileParser";
import { chunkText } from "@/lib/chunker";
import { buildTermFrequency } from "@/lib/retrieval";
import { addDocument } from "@/lib/store";
import type { DocumentChunk, StoredDocument, UploadResponse } from "@/types";

export const config = { api: { bodyParser: false } };

const MAX_FILE_SIZE = 20 * 1024 * 1024; // 20 MB

export async function POST(req: NextRequest): Promise<NextResponse<UploadResponse>> {
  try {
    const formData = await req.formData();
    const file = formData.get("file") as File | null;

    if (!file) {
      return NextResponse.json({ success: false, error: "No file provided" }, { status: 400 });
    }

    if (file.size > MAX_FILE_SIZE) {
      return NextResponse.json(
        { success: false, error: `File too large. Max size: 20 MB` },
        { status: 413 }
      );
    }

    const arrayBuffer = await file.arrayBuffer();
    const buffer = Buffer.from(arrayBuffer);

    let text: string;
    try {
      text = await extractText(buffer, file.type, file.name);
    } catch (e) {
      return NextResponse.json(
        { success: false, error: (e as Error).message },
        { status: 422 }
      );
    }

    if (!text.trim()) {
      return NextResponse.json(
        { success: false, error: "Could not extract any text from this file." },
        { status: 422 }
      );
    }

    const rawChunks = chunkText(text);
    const docId = uuidv4();

    const chunks: DocumentChunk[] = rawChunks.map((content, index) => ({
      id: `${docId}-${index}`,
      docId,
      content,
      index,
      tokens: buildTermFrequency(content),
    }));

    const preview = text.slice(0, 200).replace(/\n/g, " ").trim();

    const doc: StoredDocument = {
      id: docId,
      name: file.name,
      type: file.type || "text/plain",
      size: file.size,
      uploadedAt: new Date().toISOString(),
      chunkCount: chunks.length,
      preview: preview + (text.length > 200 ? "…" : ""),
    };

    addDocument(doc, chunks);

    return NextResponse.json({ success: true, document: doc });
  } catch (err) {
    console.error("[upload]", err);
    return NextResponse.json(
      { success: false, error: "Internal server error" },
      { status: 500 }
    );
  }
}
