import type { Artifact } from "@/lib/types";

interface ArtifactPlateProps {
  artifact: Artifact;
  compact?: boolean;
}

export function ArtifactPlate({ artifact, compact = false }: ArtifactPlateProps) {
  if (artifact.imageUrl) {
    return (
      <div
        className={`relative overflow-hidden rounded-xl border border-border bg-surface-muted ${
          compact ? "h-44" : "h-64 sm:h-72"
        }`}
      >
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src={artifact.imageUrl}
          alt={artifact.name}
          className="h-full w-full object-cover"
        />
        {artifact.imageAttribution && (
          <div className="absolute bottom-2 right-2 rounded bg-black/70 px-2 py-0.5 text-[11px] text-white">
            {artifact.imageAttribution.license}
          </div>
        )}
      </div>
    );
  }

  // Archival museum blueprint plate when no external photo is attached
  return (
    <div
      className={`relative overflow-hidden rounded-xl border border-border bg-gradient-to-br from-[#f6f1e7] via-[#efe7d8] to-[#e6dbc8] flex flex-col justify-between p-5 ${
        compact ? "h-44" : "h-64 sm:h-72"
      }`}
    >
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 opacity-25"
        style={{
          backgroundImage:
            "radial-gradient(#8c7a62 1px, transparent 1px)",
          backgroundSize: "18px 18px",
        }}
      />
      <div className="relative flex items-center justify-between text-xs font-mono uppercase tracking-widest text-muted">
        <span>Archival Plate · {artifact.eraLabel}</span>
        <span>#{String(artifact.orderIndex + 1).padStart(2, "0")}</span>
      </div>
      <div className="relative my-auto text-center">
        <div className="font-mono text-4xl sm:text-5xl font-bold tracking-tight text-foreground/90">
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
        <span>No external photo · Spec Plate</span>
      </div>
    </div>
  );
}
