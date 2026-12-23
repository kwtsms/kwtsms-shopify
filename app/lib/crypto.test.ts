import test from "node:test";
import assert from "node:assert/strict";
import { decrypt, encrypt } from "./crypto.ts";

function keys(credentials?: string, shopify?: string) {
  delete process.env.CREDENTIALS_KEY;
  delete process.env.SHOPIFY_API_SECRET;
  if (credentials) process.env.CREDENTIALS_KEY = credentials;
  if (shopify) process.env.SHOPIFY_API_SECRET = shopify;
}

test("a login saved with the Shopify secret opens after CREDENTIALS_KEY is set", () => {
  keys(undefined, "old-secret");
  const saved = encrypt("a:pass");
  assert.equal(decrypt(saved), "a:pass");
  keys("own-key", "old-secret");
  assert.equal(decrypt(saved), "a:pass");
});

test("with CREDENTIALS_KEY a new Shopify secret changes nothing", () => {
  keys("own-key", "old-secret");
  const saved = encrypt("pass");
  keys("own-key", "new-secret");
  assert.equal(decrypt(saved), "pass");
});

test("a wrong key fails, no key fails", () => {
  keys(undefined, "one");
  const saved = encrypt("pass");
  keys("two", "three");
  assert.throws(() => decrypt(saved));
  keys();
  assert.throws(() => encrypt("pass"), /required/);
});
