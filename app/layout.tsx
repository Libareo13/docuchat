// app/layout.tsx
import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "DocuChat — Chat with your documents",
  description: "Upload any document and have a conversation with it using AI. Powered by Groq LLaMA 3.",
  keywords: ["document chat", "AI", "RAG", "LLaMA", "Groq", "PDF chat"],
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" suppressHydrationWarning>
      <body>{children}</body>
    </html>
  );
}
