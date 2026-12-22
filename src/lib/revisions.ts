import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import crypto from "node:crypto";
import { list, put } from "@vercel/blob";
import type {
  ImageAttribution,
  Revision,
  RevisionPayload,
  RevisionStatus,
  RevisionType,
} from "@/lib/types";

const DATA_DIR =
  process.env.VERCEL === "1"
    ? path.join(os.tmpdir(), "history-of-things")
    : path.join(process.cwd(), "data");
const REVISIONS_FILE = path.join(DATA_DIR, "revisions.json");
const BLOB_REVISIONS_PATH = "state/revisions.json";

export interface SubmitRevisionInput {
  type: RevisionType;
  lineageSlug: string;
  artifactSlug?: string;
  payload: RevisionPayload;
  rationale: string;
  imageAttribution?: ImageAttribution;
  submittedByEmail: string;
  submittedByName: string;
}

export function validateRevisionInput(input: SubmitRevisionInput): string | null {
  if (!input.lineageSlug?.trim()) {
    return "Lineage is required.";
  }
  if (!input.rationale || input.rationale.trim().length < 5) {
    return "Please provide a brief rationale (at least 5 characters).";
  }
  if (input.type === "edit_artifact" && !input.artifactSlug?.trim()) {
    return "Target artifact slug is required for edits.";
  }
  if (input.type === "create_artifact") {
    if (!input.payload.name?.trim()) return "Artifact name is required.";
    if (!input.payload.year || input.payload.year < 1800 || input.payload.year > 2100) {
      return "Valid release year (1800–2100) is required.";
    }
    if (!input.payload.maker?.trim()) return "Maker is required.";
    if (!input.payload.summary?.trim()) return "Summary is required.";
  }

  // Mandatory image attribution enforcement when an image URL is supplied
  const imageUrl = input.payload.imageUrl?.trim();
  if (imageUrl) {
    try {
      const parsed = new URL(imageUrl);
      if (parsed.protocol !== "http:" && parsed.protocol !== "https:") {
        return "Image URL must start with http:// or https://.";
      }
    } catch {
      return "Image URL must be a valid URL.";
    }

    if (!input.imageAttribution?.license?.trim()) {
      return "Image license is required whenever an image URL is provided.";
    }
    if (!input.imageAttribution?.sourceUrl?.trim()) {
      return "Image source URL is required whenever an image URL is provided.";
    }
    try {
      const parsedSource = new URL(input.imageAttribution.sourceUrl.trim());
      if (parsedSource.protocol !== "http:" && parsedSource.protocol !== "https:") {
        return "Image source URL must start with http:// or https://.";
      }
    } catch {
      return "Image source URL must be a valid URL.";
    }
  }

  return null;
}

function shouldUseBlob(filePath?: string): boolean {
  return !filePath && Boolean(process.env.BLOB_READ_WRITE_TOKEN);
}

function readDiskRevisions(filePath: string = REVISIONS_FILE): Revision[] {
  try {
    if (!fs.existsSync(/*turbopackIgnore: true*/ filePath)) return [];
    const raw = fs.readFileSync(/*turbopackIgnore: true*/ filePath, "utf8");
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? (parsed as Revision[]) : [];
  } catch {
    return [];
  }
}

function writeDiskRevisions(revisions: Revision[], filePath: string = REVISIONS_FILE): void {
  const dir = path.dirname(filePath);
  if (!fs.existsSync(dir)) {
    fs.mkdirSync(dir, { recursive: true });
  }
  fs.writeFileSync(filePath, JSON.stringify(revisions, null, 2), "utf8");
}

async function readBlobRevisions(): Promise<Revision[]> {
  try {
    const { blobs } = await list({ prefix: BLOB_REVISIONS_PATH, limit: 5 });
    const match = blobs.find((b) => b.pathname === BLOB_REVISIONS_PATH);
    if (!match) return [];
    const res = await fetch(`${match.url}?v=${match.uploadedAt.getTime()}`, {
      cache: "no-store",
    });
    if (!res.ok) return [];
    const parsed = (await res.json()) as unknown;
    return Array.isArray(parsed) ? (parsed as Revision[]) : [];
  } catch {
    return [];
  }
}

async function writeBlobRevisions(revisions: Revision[]): Promise<void> {
  await put(BLOB_REVISIONS_PATH, JSON.stringify(revisions, null, 2), {
    access: "public",
    addRandomSuffix: false,
    allowOverwrite: true,
    cacheControlMaxAge: 0,
    contentType: "application/json",
  });
}

export async function readRevisions(filePath?: string): Promise<Revision[]> {
  if (shouldUseBlob(filePath)) {
    return readBlobRevisions();
  }
  return readDiskRevisions(filePath ?? REVISIONS_FILE);
}

async function writeRevisions(revisions: Revision[], filePath?: string): Promise<void> {
  if (shouldUseBlob(filePath)) {
    await writeBlobRevisions(revisions);
    return;
  }
  writeDiskRevisions(revisions, filePath ?? REVISIONS_FILE);
}

export async function createRevision(
  input: SubmitRevisionInput,
  filePath?: string
): Promise<{ ok: true; revision: Revision } | { ok: false; error: string }> {
  const error = validateRevisionInput(input);
  if (error) {
    return { ok: false, error };
  }

  const existing = await readRevisions(filePath);
  const revision: Revision = {
    id: `rev_${crypto.randomBytes(6).toString("hex")}`,
    type: input.type,
    status: "pending",
    lineageSlug: input.lineageSlug.trim(),
    artifactSlug: input.artifactSlug?.trim(),
    payload: input.payload,
    rationale: input.rationale.trim(),
    imageAttribution: input.payload.imageUrl?.trim() ? input.imageAttribution : undefined,
    submittedByEmail: input.submittedByEmail,
    submittedByName: input.submittedByName,
    createdAt: new Date().toISOString(),
  };

  existing.unshift(revision);
  await writeRevisions(existing, filePath);
  return { ok: true, revision };
}

export async function reviewRevision(
  id: string,
  decision: Exclude<RevisionStatus, "pending">,
  reviewerEmail: string,
  reviewNote?: string,
  filePath?: string
): Promise<{ ok: true; revision: Revision } | { ok: false; error: string }> {
  const revisions = await readRevisions(filePath);
  const idx = revisions.findIndex((r) => r.id === id);
  if (idx === -1) {
    return { ok: false, error: "Revision not found." };
  }
  if (revisions[idx].status !== "pending") {
    return { ok: false, error: `Revision is already ${revisions[idx].status}.` };
  }

  const updated: Revision = {
    ...revisions[idx],
    status: decision,
    reviewedByEmail: reviewerEmail,
    reviewedAt: new Date().toISOString(),
    reviewNote: reviewNote?.trim() || undefined,
  };
  revisions[idx] = updated;
  await writeRevisions(revisions, filePath);
  return { ok: true, revision: updated };
}
