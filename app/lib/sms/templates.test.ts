import { test } from "node:test";
import assert from "node:assert/strict";
import { renderTemplate } from "./templates.ts";

const name = (value: string) => renderTemplate("{customer_name}", { customer_name: value });

test("a link in a name is not sent", () => {
  assert.equal(name("Win a prize evil.com/x"), "Win a prize evil com x");
  assert.equal(name("http://evil.com <b>"), "http evil com b");
});

test("entities and invisible characters cannot hide a link", () => {
  for (const value of ["evil&#46;com", "evil&#x2e;com", "evil&amp;#46;com", "evil&amp;amp;amp;amp;amp;amp;#8203;.com", "evil&period;com", "evil\u200b.com", "evil&#4\u200b6;com", "evil\u{1F600}.com", "evil\u3002com"]) {
    assert.equal(name(value), "evil com");
  }
  assert.equal(name("evil.{x}com"), "evil x com");
  assert.equal(name("&constructor;"), "constructor");
  assert.equal(name("H&M"), "H&M");
});

test("line breaks and control characters become one space", () => {
  assert.equal(name("Ali\r\nPay\tnow\u0000"), "Ali Pay now");
});

test("a long Arabic name is cut on a character", () => {
  const long = "عبدالرحمن ".repeat(5);
  assert.equal(name(long), Array.from(long).slice(0, 30).join("").trim());
  assert.equal(name("\u{20000}".repeat(40)), "\u{20000}".repeat(30));
});

test("normal names stay as typed", () => {
  for (const value of ["محمد العلي", "O'Brien", "Al-Sabah", "Abdul Rahman Al Mutairi"]) {
    assert.equal(name(value), value);
  }
  assert.equal(name("Dr. Ali"), "Dr Ali");
});

test("a name with nothing left falls back", () => {
  assert.equal(name("://."), "Customer");
});

test("order number and links of the shop are not changed", () => {
  const data = { order_number: "#INV/2026.001", tracking_url: "https://example.com/t/1", shop_name: "my.shop" };
  assert.equal(
    renderTemplate("{order_number} {tracking_url} {shop_name}", data),
    "#INV/2026.001 https://example.com/t/1 my.shop",
  );
});
