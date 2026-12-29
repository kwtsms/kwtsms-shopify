import { test } from "node:test";
import assert from "node:assert/strict";
import { mapError } from "./errors.ts";

test("ERR035 to ERR037 are mapped", () => {
  for (const code of ["ERR035", "ERR036", "ERR037"]) {
    assert.ok(!mapError(code).description.startsWith("Unknown"), code);
  }
});

test("a blocked account or address is never named", () => {
  for (const code of ["ERR005", "ERR034"]) assert.doesNotMatch(JSON.stringify(mapError(code)), /block|ban|proxy|VPN/i, code);
});
