import type { Artifact } from "@/lib/types";

interface ArtifactPlateProps {
  artifact: Artifact;
  compact?: boolean;
}

export function ArtifactPlate({ artifact, compact = false }: ArtifactPlateProps) {
  const itemNo = String(artifact.orderIndex + 1).padStart(2, "0");

  if (artifact.imageUrl) {
    return (
      <div className="space-y-2">
        <div
          className={`relative overflow-hidden rounded-xl border border-border bg-[#08090c] ${
            compact ? "h-44" : "aspect-video w-full max-h-[340px]"
          }`}
        >
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src={artifact.imageUrl}
            alt={`${artifact.name} (${artifact.year}) museum plinth photograph`}
            className="h-full w-full object-cover"
          />
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#08090c]/80 via-transparent to-transparent"
          />
          <div className="absolute top-2.5 left-3 rounded border border-border bg-[#08090c]/80 px-2 py-0.5 font-mono text-[10px] uppercase tracking-[0.14em] text-accent backdrop-blur-sm">
            ITEM NO. {itemNo} · {artifact.eraLabel}
          </div>
          {artifact.imageAttribution && (
            <div className="absolute top-2.5 right-3 rounded bg-black/75 px-2 py-0.5 text-[10px] font-mono text-muted">
              {artifact.imageAttribution.license}
            </div>
          )}
          <div className="absolute inset-x-0 bottom-3 flex justify-center px-3">
            <div className="brass-plaque rounded px-3 py-1 text-center font-mono text-[10px] sm:text-[11px] font-semibold uppercase tracking-[0.14em]">
              {artifact.name} · {artifact.year}
              {artifact.designer ? ` · ${artifact.designer}` : ""}
            </div>
          </div>
        </div>
      </div>
    );
  }

  // Obsidian Blueprint fallback plate when no external photo is attached
  return (
    <div
      className={`relative overflow-hidden rounded-xl border border-border bg-gradient-to-br from-[#0f172a] via-[#101218] to-[#08090c] flex flex-col justify-between p-5 ${
        compact ? "h-44" : "h-64 sm:h-72"
      }`}
    >
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 opacity-25"
        style={{
          backgroundImage:
            "radial-gradient(rgba(212, 175, 55, 0.35) 1px, transparent 1px)",
          backgroundSize: "18px 18px",
        }}
      />
      <div className="relative flex items-center justify-between text-xs font-mono uppercase tracking-widest text-muted">
        <span>Archival Plate · {artifact.eraLabel}</span>
        <span className="text-accent">#{itemNo}</span>
      </div>
      <div className="relative my-auto text-center">
        <div className="font-mono text-4xl sm:text-5xl font-bold tracking-tight text-foreground">
          {artifact.year}
        </div>
        <div className="mt-1 font-display text-lg sm:text-xl font-semibold text-foreground">
          {artifact.name}
        </div>
        <div className="mt-1 text-xs text-muted uppercase tracking-wider">
          {artifact.maker}
          {artifact.designer ? ` · ${artifact.designer}` : ""}
        </div>
      </div>
      <div className="relative flex items-center justify-between text-[11px] font-mono text-muted border-t border-border/70 pt-2">
        <span>{artifact.slug}</span>
        <span>Blueprint Spec Plate</span>
      </div>
    </div>
  );
}
