import { describe, it } from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { createRevision, readRevisions, reviewRevision } from "./revisions";

function tempStorePath(): string {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), "hot-rev-"));
  return path.join(dir, "revisions.json");
}

describe("revisions store", () => {
  it("enforces mandatory image attribution when imageUrl is provided", async () => {
    const file = tempStorePath();
    const missingLicense = await createRevision(
      {
        type: "edit_artifact",
        lineageSlug: "apple-iphone-evolution",
        artifactSlug: "2007-iphone-2g",
        payload: {
          imageUrl: "https://example.com/iphone.jpg",
          summary: "Updated summary",
        },
        rationale: "Adding archival photo",
        imageAttribution: { license: "", sourceUrl: "https://commons.wikimedia.org/wiki/File:IPhone.jpg" },
        submittedByEmail: "contributor@historyofthings.local",
        submittedByName: "Leo Contributor",
      },
      file
    );
    assert.equal(missingLicense.ok, false);
    if (!missingLicense.ok) {
      assert.match(missingLicense.error, /license/i);
    }
  });

  it("creates, lists, and approves a revision with valid attribution", async () => {
    const file = tempStorePath();
    const created = await createRevision(
      {
        type: "edit_artifact",
        lineageSlug: "apple-iphone-evolution",
        artifactSlug: "2007-iphone-2g",
        payload: {
          imageUrl: "https://example.com/iphone.jpg",
          summary: "Original 2007 multitouch smartphone.",
        },
        rationale: "Added CC-BY-SA photo and refined summary",
        imageAttribution: {
          license: "CC BY-SA 4.0",
          sourceUrl: "https://commons.wikimedia.org/wiki/File:IPhone.jpg",
          author: "Archive Contributor",
        },
        submittedByEmail: "contributor@historyofthings.local",
        submittedByName: "Leo Contributor",
      },
      file
    );
    assert.equal(created.ok, true);
    if (!created.ok) return;

    assert.equal((await readRevisions(file)).length, 1);

    const reviewed = await reviewRevision(
      created.revision.id,
      "approved",
      "curator@historyofthings.local",
      "Verified attribution.",
      file
    );
    assert.equal(reviewed.ok, true);
    if (reviewed.ok) {
      assert.equal(reviewed.revision.status, "approved");
      assert.equal(reviewed.revision.reviewedByEmail, "curator@historyofthings.local");
    }
  });
});
