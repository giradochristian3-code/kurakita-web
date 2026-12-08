import assert from "node:assert/strict";
import test from "node:test";
import {
  createAdminSession,
  verifyAdminRequest,
  verifyAdminSession,
} from "../src/lib/admin-session";

const token = "a".repeat(64);
const now = Date.UTC(2026, 11, 7, 10);

test("admin session accepts a current signed cookie and rejects tampering, expiry, and token rotation", () => {
  const session = createAdminSession(token, now);
  assert.equal(verifyAdminSession(session, token, now + 1000), true);
  assert.equal(verifyAdminSession(session, token, now + 8 * 60 * 60 * 1000 + 1), false);
  const changedDigit = session.endsWith("0") ? "1" : "0";
  assert.equal(verifyAdminSession(`${session.slice(0, -1)}${changedDigit}`, token, now + 1000), false);
  assert.equal(verifyAdminSession(session, "b".repeat(64), now + 1000), false);
  assert.equal(verifyAdminSession("garbage", token, now), false);
  assert.equal(verifyAdminSession(session, "short", now), false);
});

test("admin write authorization accepts session or legacy token, but never neither", () => {
  const session = createAdminSession(token, now);
  assert.deepEqual(verifyAdminRequest(undefined, session, token, now + 1000), { ok: true });
  assert.deepEqual(verifyAdminRequest(token, undefined, token, now + 1000), { ok: true });
  const missing = verifyAdminRequest(undefined, undefined, token, now + 1000);
  assert.equal(missing.ok, false);
  if (!missing.ok) assert.equal(missing.status, 401);
  const invalid = verifyAdminRequest("wrong", undefined, token, now + 1000);
  assert.equal(invalid.ok, false);
  if (!invalid.ok) assert.equal(invalid.status, 403);
});
