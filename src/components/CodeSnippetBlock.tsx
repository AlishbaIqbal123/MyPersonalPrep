"use client";

import { useState } from "react";
import { Check, Code2, Copy } from "lucide-react";
import type { CodeSnippet } from "@/types/nsct";

export function CodeSnippetBlock({
  snippet,
  variant = "dark",
}: {
  snippet: CodeSnippet;
  variant?: "dark" | "prompt";
}) {
  const [copied, setCopied] = useState(false);

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(snippet.code);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 1600);
    } catch {
      // Clipboard may be blocked in insecure contexts
    }
  };

  return (
    <div
      className={`overflow-hidden rounded-2xl border shadow-sm ${
        variant === "prompt"
          ? "border-[#B59580] bg-[#1F1612]"
          : "border-[#3E2D25] bg-[#1B1411]"
      }`}
    >
      <div className="flex items-center justify-between gap-2 border-b border-[#3E2D25] bg-[#120D0B] px-3.5 py-2">
        <div className="flex min-w-0 items-center gap-2">
          <Code2 className="h-3.5 w-3.5 shrink-0 text-[#F3C49B]" />
          <span className="rounded-full bg-[#36241B] px-2.5 py-0.5 font-mono text-[10px] font-bold uppercase tracking-wide text-[#F3C49B]">
            {snippet.language}
          </span>
          {snippet.title && (
            <span className="truncate text-[11px] font-semibold text-[#EADAD0]">
              {snippet.title}
            </span>
          )}
        </div>

        <button
          type="button"
          onClick={handleCopy}
          className="inline-flex shrink-0 items-center gap-1 rounded-full bg-[#36241B] px-2.5 py-0.5 text-[10px] font-semibold text-[#FAF4EE] transition-colors hover:bg-[#4D3428] hover:text-white"
        >
          {copied ? (
            <>
              <Check className="h-3 w-3 text-[#7ED49E]" />
              <span>Copied</span>
            </>
          ) : (
            <>
              <Copy className="h-3 w-3" />
              <span>Copy</span>
            </>
          )}
        </button>
      </div>

      <pre className="overflow-x-auto p-3.5 font-mono text-[12px] leading-relaxed text-[#FAF4EE]">
        <code>{snippet.code}</code>
      </pre>
    </div>
  );
}
