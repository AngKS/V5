import test from "node:test";
import assert from "node:assert/strict";
import {
  referral,
  score,
  match,
  projectMatch,
  routes,
  tools,
} from "../src/lib/guide";

test("only recognised referral domains contribute a weak signal", () => {
  assert.equal(
    referral("https://www.linkedin.com/in/anyone?query=x"),
    "LinkedIn referral",
  );
  assert.equal(referral("https://notgithub.com/"), undefined);
  assert.equal(referral(""), undefined);
  assert.equal(score(["GitHub referral"]).index, -1);
});
test("deduplicate signals and avoid guessing when tied", () => {
  assert.equal(score(["GitHub link", "GitHub link", "Résumé link"]).index, -1);
  assert.equal(score(["Experience expanded", "LinkedIn referral"]).index, 0);
  assert.equal(score(["Mocha Docs", "Contact link"]).index, 2);
  assert.equal(score(["Writing"]).index, 3);
});
test("route clear shortcuts and leave ambiguous requests to Needle", () => {
  assert.equal(match("I'm hiring"), 0);
  assert.equal(match("show me your résumé"), 0);
  assert.equal(match("show me your previous jobs"), 0);
  assert.equal(match("Tech stack"), 1);
  assert.equal(match("I am hiring for AWS"), -1);
  assert.equal(match("tell me about your past roles"), -1);
  assert.equal(new Set(tools.map((t) => t.name)).size, routes.length);
});

test("project choice and layout intent can vary independently", () => {
  assert.equal(projectMatch("How was Sundown built?"), 1);
  assert.equal(match("How was Sundown built?"), 1);
  assert.equal(match("Sundown results"), 2);
  assert.equal(projectMatch("Mocha Docs architecture"), 2);
  assert.equal(match("Mocha Docs architecture"), 1);
  assert.equal(projectMatch("Compare Lychee and Sundown"), -1);
});

import {
  blocks,
  original,
  pageProgram,
  repoIndex,
  restoreView,
  sources,
} from "../src/lib/view-plan";
import {
  extract,
  firecrawlBase,
  readRepository,
} from "../src/lib/repository-context";
test("only valid local plans can rebuild the page", () => {
  for (const bad of [
    "{",
    null,
    '{"layout":9}',
    '{"layout":1,"project":0,"focus":"Layer"}',
  ])
    assert.deepEqual(restoreView(bad), original);
  for (let layout = 0; layout < 4; layout++) {
    const v = { layout, project: 0, focus: repoIndex("Show me Layer") };
    assert.deepEqual(
      restoreView(JSON.stringify({ ...v, query: "private" })),
      v,
    );
    assert.equal(blocks(v)[0], "Repos");
    assert.equal(blocks(v).length, new Set(blocks(v)).size);
    assert(!pageProgram(v).includes("Layer"));
  }
});
test("repository summaries are bounded plain text", () => {
  const doc =
    "# Title\n\nA sufficiently long introduction about a public project maintained for this website.\n\n## Architecture\n\n- A useful description of the local application.\n\n## Features\n\n- [Reading](https://example.com/) works even without a network connection.";
  const data = extract(sources[0], doc, "GitHub");
  assert.deepEqual(data?.implementation, [
    "A useful description of the local application.",
  ]);
  assert.equal(data?.features.length, 1);
  assert(!JSON.stringify(data).includes("https://"));
});
test("Firecrawl can only fetch the selected public page and authentication never follows a fallback", async () => {
  const url = process.env.FIRECRAWL_API_URL,
    key = process.env.FIRECRAWL_API_KEY;
  const fetcher = global.fetch;
  const calls: { url: string; init?: RequestInit }[] = [];
  try {
    process.env.FIRECRAWL_API_URL = "https://example.test";
    process.env.FIRECRAWL_API_KEY = "test";
    global.fetch = async (url, init) => {
      calls.push({ url: String(url), init });
      return new Response(null, { status: 401 });
    };
    assert.equal((await readRepository(sources[1])).source, "Portfolio");
    assert.equal(calls[0].url, "https://example.test/v2/scrape");
    assert.equal(
      JSON.parse(String(calls[0].init?.body)).url,
      "https://github.com/AngKS/Layer",
    );
    assert.equal(calls[0].init?.redirect, "error");
    assert.equal(calls[1].init?.headers, undefined);
    global.fetch = async () =>
      Response.json({
        success: true,
        data: {
          markdown:
            "# Layer\n\nAn editable canvas with enough room to design a prototype for a mobile app.",
        },
      });
    assert.equal((await readRepository(sources[1])).source, "Firecrawl");
  } finally {
    global.fetch = fetcher;
    if (url === undefined) delete process.env.FIRECRAWL_API_URL;
    else process.env.FIRECRAWL_API_URL = url;
    if (key === undefined) delete process.env.FIRECRAWL_API_KEY;
    else process.env.FIRECRAWL_API_KEY = key;
  }
});

test("Firecrawl accepts a hostname or quoted HTTPS address and rejects insecure configuration", () => {
  assert.equal(firecrawlBase(" example.test ").origin, "https://example.test");
  assert.equal(
    firecrawlBase('"https://example.test/"').origin,
    "https://example.test",
  );
  for (const invalid of [
    "",
    "/api",
    "http://example.test",
    "https://user@example.test",
    "https://example.test?x=y",
  ]) {
    assert.throws(() => firecrawlBase(invalid));
  }
});
