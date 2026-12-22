import { describe, it } from "node:test";
import assert from "node:assert/strict";
import { hasPermission, sanitizeRedirectPath } from "./permissions";
import { createSessionToken, SESSION_TTL_SECONDS, verifySessionToken } from "./session";
import type { AuthUser } from "../types";

const sampleUser: AuthUser = {
  id: "user_curator",
  email: "curator@historyofthings.local",
  name: "Maya Curator",
  role: "curator",
};

describe("auth & RBAC", () => {
  it("creates and verifies a valid session token", async () => {
    const now = 1_700_000_000;
    const token = await createSessionToken(sampleUser, now);
    const verified = await verifySessionToken(token, now + 60);
    assert.deepEqual(verified, sampleUser);
  });

  it("rejects forged session tokens", async () => {
    const now = 1_700_000_000;
    const token = await createSessionToken(sampleUser, now);
    const [payload] = token.split(".");
    const forged = `${payload}.forged_signature`;
    const verified = await verifySessionToken(forged, now + 60);
    assert.equal(verified, null);
  });

  it("rejects expired session tokens", async () => {
    const now = 1_700_000_000;
    const token = await createSessionToken(sampleUser, now);
    const verified = await verifySessionToken(token, now + SESSION_TTL_SECONDS + 1);
    assert.equal(verified, null);
  });

  it("enforces role permissions accurately", () => {
    assert.equal(hasPermission("reader", "suggest_edits"), false);
    assert.equal(hasPermission("contributor", "suggest_edits"), true);
    assert.equal(hasPermission("contributor", "review_revisions"), false);
    assert.equal(hasPermission("curator", "review_revisions"), true);
    assert.equal(hasPermission("curator", "manage_users"), false);
    assert.equal(hasPermission("admin", "manage_users"), true);
  });

  it("blocks open redirects in login next parameter", () => {
    assert.equal(sanitizeRedirectPath("/curator"), "/curator");
    assert.equal(sanitizeRedirectPath("https://evil.com"), "/account");
    assert.equal(sanitizeRedirectPath("//evil.com/phish"), "/account");
  });
});
