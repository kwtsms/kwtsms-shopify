/*
 * FILE:      app/lib/db/sms-log-schema.test.ts
 * CREATED:   2026-12-03 22:04 +03
 * TASK:      #2172
 * AUTHOR:    kwtSMS integration
 * WHAT:      Offline check that SmsLog credit columns are Float in the Prisma schema.
 * WHY:       The kwtSMS API may return decimal credits (1.5); an Int column makes Prisma reject the log row.
 * USAGE:     npm test
 * DEPENDS:   prisma/schema.prisma
 */
import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";

test("SmsLog.pointsCharged and balanceAfter accept decimals", () => {
  const schema = readFileSync(new URL("../../../prisma/schema.prisma", import.meta.url), "utf8");
  const model = schema.match(/model SmsLog \{[\s\S]*?\n\}/)?.[0] ?? "";
  assert.match(model, /pointsCharged\s+Float\b/);
  assert.match(model, /balanceAfter\s+Float\?/);
});
