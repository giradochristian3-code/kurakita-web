import assert from "node:assert/strict";
import test from "node:test";
import { verifyAdminCredentials } from "../src/lib/admin-login";

test("admin login requires both configured email and exact password", () => {
  const configured = { email: "owner@example.test", password: "test-password" };
  assert.equal(verifyAdminCredentials("OWNER@example.test", "test-password", configured), true);
  assert.equal(verifyAdminCredentials("other@example.test", "test-password", configured), false);
  assert.equal(verifyAdminCredentials("owner@example.test", "wrong", configured), false);
  assert.equal(verifyAdminCredentials("owner@example.test", " test-password ", configured), false);
  assert.equal(verifyAdminCredentials(undefined, undefined, configured), false);
  assert.equal(verifyAdminCredentials("", "", { email: "", password: "" }), false);
});
