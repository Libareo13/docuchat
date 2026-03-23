// lib/fileParser.ts
// Extracts plain text from uploaded files.

export async function extractText(
  buffer: Buffer,
  mimeType: string,
  filename: string
): Promise<string> {
  const ext = filename.split(".").pop()?.toLowerCase() ?? "";

  // ── PDF ──────────────────────────────────────────────────────────────────
  if (mimeType === "application/pdf" || ext === "pdf") {
    const pdfParse = (await import("pdf-parse")).default;
    const data = await pdfParse(buffer);
    return data.text;
  }

  // ── DOCX ─────────────────────────────────────────────────────────────────
  if (
    mimeType ===
      "application/vnd.openxmlformats-officedocument.wordprocessingml.document" ||
    ext === "docx"
  ) {
    const mammoth = await import("mammoth");
    const result = await mammoth.extractRawText({ buffer });
    return result.value;
  }

  // ── Plain text / Markdown / CSV ───────────────────────────────────────────
  if (
    mimeType.startsWith("text/") ||
    ["txt", "md", "mdx", "csv", "json"].includes(ext)
  ) {
    return buffer.toString("utf-8");
  }

  throw new Error(
    `Unsupported file type: ${mimeType || ext}. Supported: PDF, DOCX, TXT, MD, CSV, JSON`
  );
}
