import { revalidatePath } from "next/cache";
import { NextResponse } from "next/server";
import { hasPermission } from "@/lib/auth/permissions";
import { getCurrentUser } from "@/lib/auth/server";
import { reviewRevision } from "@/lib/revisions";

export async function POST(
  request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  const user = await getCurrentUser();
  if (!user) {
    return NextResponse.json({ error: "Authentication required." }, { status: 401 });
  }
  if (!hasPermission(user.role, "review_revisions")) {
    return NextResponse.json({ error: "Curator permission required." }, { status: 403 });
  }

  const { id } = await params;
  let body: { decision?: string; reviewNote?: string };
  try {
    body = (await request.json()) as { decision?: string; reviewNote?: string };
  } catch {
    return NextResponse.json({ error: "Invalid JSON body." }, { status: 400 });
  }

  if (body.decision !== "approved" && body.decision !== "rejected") {
    return NextResponse.json(
      { error: "Decision must be 'approved' or 'rejected'." },
      { status: 400 }
    );
  }

  const result = await reviewRevision(id, body.decision, user.email, body.reviewNote);
  if (!result.ok) {
    return NextResponse.json({ error: result.error }, { status: 400 });
  }

  revalidatePath("/curator");
  revalidatePath("/account");
  revalidatePath("/admin");
  if (result.revision.status === "approved") {
    revalidatePath("/");
    revalidatePath("/explore");
    revalidatePath("/search");
    revalidatePath("/compare");
    revalidatePath(`/lineage/${result.revision.lineageSlug}`);
    if (result.revision.artifactSlug) {
      revalidatePath(`/artifact/${result.revision.artifactSlug}`);
    }
  }

  return NextResponse.json({ revision: result.revision });
}
