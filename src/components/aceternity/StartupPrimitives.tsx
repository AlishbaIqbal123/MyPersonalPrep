"use client";

import React, { useState } from "react";
import { ChevronDown } from "lucide-react";

/**
 * Aceternity-inspired architectural grid + soft warm spotlight backdrop.
 * Uses pure CSS radial masks — zero animation runtime overhead.
 */
export function GridHeroBackdrop({
  children,
  className = "",
}: {
  children: React.ReactNode;
  className?: string;
}) {
  return (
    <section
      className={`relative overflow-hidden rounded-[28px] border border-[#D4C0B2] bg-[#FFFFFF] shadow-pin ${className}`}
    >
      {/* Subtle architectural grid lines */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 opacity-65"
        style={{
          backgroundImage:
            "linear-gradient(to right, rgba(168, 128, 102, 0.14) 1px, transparent 1px), linear-gradient(to bottom, rgba(168, 128, 102, 0.14) 1px, transparent 1px)",
          backgroundSize: "38px 38px",
          maskImage:
            "radial-gradient(ellipse 85% 75% at 50% 20%, #000 45%, transparent 100%)",
          WebkitMaskImage:
            "radial-gradient(ellipse 85% 75% at 50% 20%, #000 45%, transparent 100%)",
        }}
      />
      {/* Warm editorial top-left & bottom-right radial spotlight washes */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -left-24 -top-28 h-80 w-80 rounded-full bg-[#F5DDD2]/70 blur-3xl"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -bottom-24 right-8 h-72 w-72 rounded-full bg-[#EFE0D1]/75 blur-3xl"
      />
      <div className="relative z-10">{children}</div>
    </section>
  );
}

/**
 * Cursor-tracking subtle spotlight hover card (Aceternity Card Spotlight).
 */
export function SpotlightCard({
  children,
  className = "",
}: {
  children: React.ReactNode;
  className?: string;
}) {
  const [pos, setPos] = useState({ x: 0, y: 0, active: false });

  const handleMove = (e: React.MouseEvent<HTMLDivElement>) => {
    const rect = e.currentTarget.getBoundingClientRect();
    setPos({
      x: e.clientX - rect.left,
      y: e.clientY - rect.top,
      active: true,
    });
  };

  return (
    <div
      onMouseMove={handleMove}
      onMouseLeave={() => setPos((p) => ({ ...p, active: false }))}
      className={`group relative overflow-hidden rounded-[24px] border border-[#D4C0B2] bg-[#FFFFFF] shadow-pin transition-all duration-300 hover:border-[#B59580] hover:shadow-pin-hover ${className}`}
    >
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 transition-opacity duration-300"
        style={{
          opacity: pos.active ? 1 : 0,
          background: `radial-gradient(360px circle at ${pos.x}px ${pos.y}px, rgba(168, 86, 75, 0.09), transparent 70%)`,
        }}
      />
      <div className="relative z-10 h-full">{children}</div>
    </div>
  );
}

export function BentoGrid({
  children,
  className = "",
}: {
  children: React.ReactNode;
  className?: string;
}) {
  return (
    <div className={`grid grid-cols-1 gap-5 md:grid-cols-12 ${className}`}>
      {children}
    </div>
  );
}

export function BentoCard({
  children,
  className = "",
}: {
  children: React.ReactNode;
  className?: string;
}) {
  return (
    <SpotlightCard className={`p-6 ${className}`}>{children}</SpotlightCard>
  );
}

/**
 * Seamless pure-CSS marquee strip for domains & featured engineering teams.
 */
export function InfiniteMarquee({
  items,
}: {
  items: Array<{ label: string; tag?: string }>;
}) {
  const doubled = [...items, ...items];
  return (
    <div
      className="relative overflow-hidden py-1"
      style={{
        maskImage:
          "linear-gradient(to right, transparent, black 8%, black 92%, transparent)",
        WebkitMaskImage:
          "linear-gradient(to right, transparent, black 8%, black 92%, transparent)",
      }}
    >
      <div className="animate-marquee gap-3">
        {doubled.map((item, idx) => (
          <div
            key={`${item.label}-${idx}`}
            className="inline-flex shrink-0 items-center gap-2 rounded-full border border-[#D4C0B2] bg-[#FFFFFF] px-4 py-2 text-xs font-semibold text-[#1C120E] shadow-sm"
          >
            <span className="h-2 w-2 rounded-full bg-[#A8564B]" />
            <span>{item.label}</span>
            {item.tag && (
              <span className="rounded-full bg-[#EDE2D8] px-2 py-0.5 font-mono text-[10px] font-bold text-[#3D2D25]">
                {item.tag}
              </span>
            )}
          </div>
        ))}
      </div>
    </div>
  );
}

export interface FaqItem {
  q: string;
  a: string;
}

export function FaqAccordion({ items }: { items: FaqItem[] }) {
  const [openIdx, setOpenIdx] = useState<number | null>(0);

  return (
    <div className="divide-y divide-[#D4C0B2] overflow-hidden rounded-[24px] border border-[#D4C0B2] bg-[#FFFFFF] shadow-pin">
      {items.map((item, idx) => {
        const isOpen = openIdx === idx;
        return (
          <div key={item.q}>
            <button
              type="button"
              onClick={() => setOpenIdx(isOpen ? null : idx)}
              className="flex w-full items-center justify-between gap-4 px-6 py-4 text-left transition-colors hover:bg-[#F7F1EC]"
              aria-expanded={isOpen}
            >
              <span className="text-sm font-bold text-[#1C120E] sm:text-base">
                {item.q}
              </span>
              <span
                className={`flex h-7 w-7 shrink-0 items-center justify-center rounded-full border border-[#D4C0B2] bg-[#F7F1EC] text-[#1C120E] transition-transform duration-200 ${
                  isOpen ? "rotate-180 bg-[#241610] text-white" : ""
                }`}
              >
                <ChevronDown className="h-4 w-4" />
              </span>
            </button>
            {isOpen && (
              <div className="border-t border-[#EDE2D8] bg-[#FAF6F2] px-6 py-4 text-sm leading-relaxed text-[#3D2D25]">
                {item.a}
              </div>
            )}
          </div>
        );
      })}
    </div>
  );
}
