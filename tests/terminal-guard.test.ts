import { test } from "node:test";
import assert from "node:assert/strict";
import { clientNetwork, normalizeNetwork } from "../src/lib/terminal-guard";

test("network identity canonicalizes IPv6 and ignores untrusted forwarded headers", () => {
  assert.equal(normalizeNetwork("192.0.2.4"), "192.0.2.4");
  assert.equal(normalizeNetwork("::ffff:192.0.2.4"), "192.0.2.4");
  assert.equal(
    normalizeNetwork("2001:db8:1234:5678::1"),
    normalizeNetwork("2001:0db8:1234:5678:abcd:1234:9:2"),
  );
  assert.equal(normalizeNetwork("192.0.2.4, 198.51.100.1"), null);
  assert.equal(normalizeNetwork("garbage"), null);
  const previous = process.env.VERCEL;
  try {
    delete process.env.VERCEL;
    const request = new Request("https://example.com/api/terminal", {
      headers: {
        "x-forwarded-for": "192.0.2.4",
        "x-vercel-forwarded-for": "192.0.2.4",
      },
    });
    assert.equal(clientNetwork(request), null);
    process.env.VERCEL = "1";
    assert.equal(clientNetwork(request), "192.0.2.4");
    request.headers.delete("x-vercel-forwarded-for");
    assert.equal(
      clientNetwork(request),
      null,
      "no fallback to spoofable headers",
    );
  } finally {
    if (previous === undefined) delete process.env.VERCEL;
    else process.env.VERCEL = previous;
  }
});
