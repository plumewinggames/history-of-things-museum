"use client";

import { useState } from "react";
import { ArtifactPlate } from "@/components/ArtifactPlate";
import type { Artifact } from "@/lib/types";

interface OverlayCompareSliderProps {
  left: Artifact;
  right: Artifact;
}

export function OverlayCompareSlider({ left, right }: OverlayCompareSliderProps) {
  const [revealPercent, setRevealPercent] = useState(50);

  return (
    <div className="rounded-2xl border border-border bg-surface p-5 space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div>
          <h2 className="font-display text-lg font-bold">Visual Overlay Reveal</h2>
          <p className="text-xs text-muted">
            Drag the slider to wipe between {left.name} ({left.year}) and {right.name} ({right.year})
          </p>
        </div>
        <span className="font-mono text-xs text-muted">{revealPercent}% split</span>
      </div>

      <div className="relative h-64 sm:h-72 overflow-hidden rounded-xl border border-border select-none">
        {/* Right (underlay) */}
        <div className="absolute inset-0">
          <ArtifactPlate artifact={right} />
        </div>

        {/* Left (clipped overlay) */}
        <div
          className="absolute inset-0 overflow-hidden"
          style={{ clipPath: `inset(0 ${100 - revealPercent}% 0 0)` }}
        >
          <ArtifactPlate artifact={left} />
        </div>

        {/* Divider line */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute top-0 bottom-0 w-0.5 bg-accent shadow-[0_0_8px_rgba(0,0,0,0.4)]"
          style={{ left: `${revealPercent}%` }}
        >
          <div className="absolute top-1/2 -translate-x-1/2 -translate-y-1/2 h-7 w-7 rounded-full bg-accent text-white flex items-center justify-center text-xs font-mono shadow">
            ↔
          </div>
        </div>
      </div>

      <input
        type="range"
        min={0}
        max={100}
        value={revealPercent}
        onChange={(e) => setRevealPercent(Number(e.target.value))}
        aria-label="Overlay comparison slider"
        className="w-full accent-[#b45309] cursor-pointer"
      />
    </div>
  );
}
