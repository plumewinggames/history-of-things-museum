import { NextResponse } from "next/server";
import { hasPermission } from "@/lib/auth/permissions";
import { getCurrentUser } from "@/lib/auth/server";
import { createRevision, readRevisions } from "@/lib/revisions";
import type { ImageAttribution, RevisionPayload, RevisionType } from "@/lib/types";

export async function GET() {
  const user = await getCurrentUser();
  if (!user) {
    return NextResponse.json({ error: "Authentication required." }, { status: 401 });
  }
  const all = await readRevisions();
  const visible = hasPermission(user.role, "review_revisions")
    ? all
    : all.filter((r) => r.submittedByEmail === user.email);
  return NextResponse.json({ revisions: visible });
}

export async function POST(request: Request) {
  const user = await getCurrentUser();
  if (!user) {
    return NextResponse.json({ error: "Authentication required." }, { status: 401 });
  }

  let body: {
    type?: RevisionType;
    lineageSlug?: string;
    artifactSlug?: string;
    payload?: RevisionPayload;
    rationale?: string;
    imageAttribution?: ImageAttribution;
  };
  try {
    body = (await request.json()) as typeof body;
  } catch {
    return NextResponse.json({ error: "Invalid JSON payload." }, { status: 400 });
  }

  const type = body.type;
  if (type !== "edit_artifact" && type !== "create_artifact") {
    return NextResponse.json({ error: "Invalid revision type." }, { status: 400 });
  }

  const neededPermission =
    type === "create_artifact" ? "create_artifacts" : "suggest_edits";
  if (!hasPermission(user.role, neededPermission)) {
    return NextResponse.json(
      { error: "Your role does not have permission for this action." },
      { status: 403 }
    );
  }

  const result = await createRevision({
    type,
    lineageSlug: body.lineageSlug ?? "",
    artifactSlug: body.artifactSlug,
    payload: body.payload ?? {},
    rationale: body.rationale ?? "",
    imageAttribution: body.imageAttribution,
    submittedByEmail: user.email,
    submittedByName: user.name,
  });

  if (!result.ok) {
    return NextResponse.json({ error: result.error }, { status: 400 });
  }

  return NextResponse.json({ revision: result.revision }, { status: 201 });
}
