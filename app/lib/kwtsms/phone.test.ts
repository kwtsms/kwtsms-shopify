import test from "node:test";
import assert from "node:assert/strict";
import { normalize } from "./phone.ts";

test("local numbers get the default country code", () => {
  for (const local of ["96512345", "96501234", "50001234", "98000000", "90012345", "66000000"]) {
    assert.equal(normalize(local, "965").normalized, `965${local}`);
    const arabic = local.replace(/\d/g, (d) => String.fromCharCode(0x660 + Number(d)));
    assert.equal(normalize(arabic, "965").normalized, `965${local}`);
  }
  assert.equal(normalize("0551234567", "966").normalized, "966551234567");
});

test("a number with a country code keeps it", () => {
  for (const full of ["+965 50000000", "0096550000000", "96550000000"]) {
    assert.deepEqual(normalize(full, "965"), { valid: true, normalized: "96550000000" });
  }
  for (const full of ["+29800000", "0029800000", " (+298) 00000"]) {
    assert.equal(normalize(full, "965").normalized, "29800000");
  }
  assert.equal(normalize("", "965").valid, false);
});
