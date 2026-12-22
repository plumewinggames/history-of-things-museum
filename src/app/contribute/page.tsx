import { Suspense } from "react";
import { ContributeWizard } from "@/components/ContributeWizard";
import { requirePageAuth } from "@/lib/auth/server";
import { getLineages } from "@/lib/repository";
import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Contribute Artifact",
};

async function ContributeContent() {
  await requirePageAuth("create_artifacts", "/contribute");
  const lineages = getLineages();

  return (
    <div className="mx-auto max-w-4xl px-4 py-12 space-y-6">
      <div className="border-b border-border pb-5">
        <p className="text-xs font-mono uppercase tracking-widest text-accent">
          Creation Wizard
        </p>
        <h1 className="font-display text-3xl font-bold mt-1">
          Propose a New Artifact
        </h1>
        <p className="text-sm text-muted mt-1">
          Fields are generated from each lineage&apos;s <code className="font-mono">specTemplate</code>. Image URLs require license and source attribution.
        </p>
      </div>

      <ContributeWizard lineages={lineages} />
    </div>
  );
}

export default function ContributePage() {
  return (
    <Suspense fallback={<div className="mx-auto max-w-4xl px-4 py-12 text-sm text-muted">Loading wizard...</div>}>
      <ContributeContent />
    </Suspense>
  );
}
