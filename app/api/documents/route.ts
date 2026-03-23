// app/api/documents/route.ts
import { NextRequest, NextResponse } from "next/server";
import { getAllDocuments, deleteDocument } from "@/lib/store";

export async function GET() {
  return NextResponse.json({ documents: getAllDocuments() });
}

export async function DELETE(req: NextRequest) {
  const { searchParams } = new URL(req.url);
  const id = searchParams.get("id");
  if (!id) {
    return NextResponse.json({ error: "Missing id" }, { status: 400 });
  }
  const deleted = deleteDocument(id);
  return NextResponse.json({ success: deleted });
}
