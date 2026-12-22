import { test } from "node:test";
import assert from "node:assert/strict";
import { mapError } from "./errors.ts";

test("ERR034 to ERR037 are mapped", () => {
  for (const code of ["ERR034", "ERR035", "ERR036", "ERR037"]) {
    assert.ok(!mapError(code).description.startsWith("Unknown"), code);
  }
});
