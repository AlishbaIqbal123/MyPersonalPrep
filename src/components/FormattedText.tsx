"use client";

import React from "react";

interface FormattedTextProps {
  text: string;
  className?: string;
  block?: boolean;
  boldLeadColon?: boolean;
}

const INLINE_TOKEN_RE = /(`[^`]+`|\*\*[^*]+\*\*)/g;

function renderInlineTokens(segment: string): React.ReactNode[] {
  const parts = segment.split(INLINE_TOKEN_RE);
  return parts.map((part, idx) => {
    if (!part) return null;
    if (part.startsWith("`") && part.endsWith("`") && part.length >= 2) {
      return (
        <code
          key={idx}
          className="mx-[1px] inline rounded-md border border-[#D4C0B2] bg-[#F1E6DD] px-1.5 py-[1px] font-mono text-[0.86em] font-semibold text-[#2E170E]"
        >
          {part.slice(1, -1)}
        </code>
      );
    }
    if (part.startsWith("**") && part.endsWith("**") && part.length >= 4) {
      return (
        <strong key={idx} className="font-bold text-[#1C120E]">
          {part.slice(2, -2)}
        </strong>
      );
    }
    return <React.Fragment key={idx}>{part}</React.Fragment>;
  });
}

function renderLine(line: string, boldLeadColon: boolean): React.ReactNode {
  if (boldLeadColon) {
    const colonIdx = line.indexOf(":");
    if (
      colonIdx > 1 &&
      colonIdx <= 36 &&
      !line.slice(0, colonIdx).includes("`") &&
      !line.slice(0, colonIdx).includes("**") &&
      !line.startsWith("http")
    ) {
      const lead = line.slice(0, colonIdx + 1);
      const rest = line.slice(colonIdx + 1);
      return (
        <>
          <strong className="font-bold text-[#1C120E]">{lead}</strong>
          {renderInlineTokens(rest)}
        </>
      );
    }
  }
  return renderInlineTokens(line);
}

/**
 * Safely renders inline markdown (`code` and **bold**) into structured React
 * elements without dangerouslySetInnerHTML, preventing literal backticks or
 * asterisks from leaking into the UI.
 */
export function FormattedText({
  text,
  className = "",
  block = false,
  boldLeadColon = false,
}: FormattedTextProps) {
  if (!text) return null;

  if (!block) {
    return <span className={className}>{renderLine(text, boldLeadColon)}</span>;
  }

  const paragraphs = text
    .split(/\n{2,}/)
    .map((p) => p.trim())
    .filter(Boolean);

  return (
    <div className={`space-y-2.5 ${className}`}>
      {paragraphs.map((para, pIdx) => {
        const lines = para.split("\n");
        return (
          <p key={pIdx} className="leading-relaxed">
            {lines.map((ln, lIdx) => (
              <React.Fragment key={lIdx}>
                {lIdx > 0 && <br />}
                {renderLine(ln, boldLeadColon)}
              </React.Fragment>
            ))}
          </p>
        );
      })}
    </div>
  );
}
