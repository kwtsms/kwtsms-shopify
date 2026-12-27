// A send with an unknown outcome is never reported as sent, and redirects are not followed.
import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { registerHooks } from "node:module";

// client.ts is written for the bundler: extensionless imports and a named JSON import.
registerHooks({
  resolve(spec, context, next) {
    return next(spec.startsWith("./") && !/\.\w+$/.test(spec) ? `${spec}.ts` : spec, context);
  },
  load(url, context, next) {
    if (!url.endsWith("/package.json")) return next(url, context);
    const { version } = JSON.parse(readFileSync(new URL(url), "utf8"));
    return { format: "module", shortCircuit: true, source: `export const version = ${JSON.stringify(version)};` };
  },
});
const { KwtSmsClient } = await import("./client.ts");

const client = new KwtSmsClient({ username: "u", password: "p" });
const realFetch = globalThis.fetch;

async function sendWith(fake: (url: string, init: RequestInit) => Promise<Response>) {
  globalThis.fetch = fake as typeof fetch;
  try {
    return await client.send("96550000001", "hi");
  } finally {
    globalThis.fetch = realFetch;
  }
}
const reply = (status: number, body: string) => sendWith(async () => new Response(body, { status }));
const code = (r: Awaited<ReturnType<typeof reply>>) => (r.ok ? "SENT" : r.error.code);

test("redirects are not followed", async () => {
  let redirect: unknown;
  await sendWith(async (_url, init) => {
    redirect = init.redirect;
    return new Response('{"result":"OK"}');
  });
  assert.equal(redirect, "manual");
});

test("OK is sent, ERR code is a refusal", async () => {
  assert.equal(code(await reply(200, '{"result":"OK","msg-id":"1"}')), "SENT");
  assert.equal(code(await reply(500, '{"result":"ERROR","code":"ERR010"}')), "ERR010");
});

test("unknown answers are unconfirmed", async () => {
  for (const [status, body] of [
    [307, ""],
    [307, '{"result":"OK"}'],
    [502, "<html>"],
    [200, "nope"],
    [200, '{"msg-id":"1"}'],
    [500, '{"result":"ERROR"}'],
  ] as const) {
    assert.equal(code(await reply(status, body)), "UNCONFIRMED", `${status} ${body}`);
  }
});

test("transport errors", async () => {
  const fail = (cause: string) =>
    sendWith(async () => {
      throw new TypeError("fetch failed", { cause: { code: cause } });
    });
  assert.equal(code(await fail("ECONNRESET")), "UNCONFIRMED");
  assert.equal(code(await fail("ECONNREFUSED")), "NETWORK");
  assert.equal(code(await sendWith(async () => { throw new DOMException("x", "AbortError"); })), "UNCONFIRMED");
});
