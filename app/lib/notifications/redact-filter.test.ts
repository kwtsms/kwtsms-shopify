import test from "node:test";
import assert from "node:assert/strict";
import { customerLogFilter } from "./redact-filter.ts";

test("logs are found by customer id and by phone", () => {
  assert.deepEqual(customerLogFilter({ id: 123, phone: "+965 5000 0000" }), [
    { customerId: "123" },
    { phone: { contains: "96550000000" } },
  ]);
  assert.deepEqual(customerLogFilter({ id: 123, phone: null }), [{ customerId: "123" }]);
});

test("every way to write the number matches the logged one", () => {
  for (const phone of ["50000000", "050000000", "0096550000000", "\u0665\u0660\u0660\u0660\u0660\u0660\u0660\u0660"]) {
    const [match] = customerLogFilter({ phone }) as [{ phone: { contains: string } }];
    assert.ok("96550000000".includes(match.phone.contains), phone);
  }
});

test("no customer data matches no logs", () => {
  for (const customer of [undefined, {}, { phone: "" }, { phone: "abc" }, { phone: "5" }]) {
    assert.deepEqual(customerLogFilter(customer), []);
  }
});
