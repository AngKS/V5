import assert from "node:assert/strict";
import test from "node:test";
import { GET as markdown } from "../src/app/KNOWLEDGE.md/route";
import { GET as index } from "../src/app/api/agent/route";
import { GET as directory } from "../src/app/llms.txt/route";
import { fieldNotes, knowledgeDate } from "../src/content/knowledge";
import { searchEvidence } from "../src/lib/agent-tool-data";
import { publicFacts } from "../src/lib/insight-data";
import { localInsight, searchFacts } from "../src/lib/insight-search";
import { serverEncoder } from "../src/lib/insights-server";
import { localView, readSurface, updateSurface } from "../src/lib/playground";
import { blocks, original, restoreView } from "../src/lib/view-plan";
import { portfolioToolFetch } from "../src/lib/terminal-tools";
import { portfolioTools } from "../src/lib/webmcp";

const data = {
  facts: publicFacts([]),
  projects: [],
  activity: null,
  recent: null,
};

test("the Markdown, discovery resources and search citations come from the same public records", async () => {
  const res = markdown();
  assert.match(res.headers.get("content-type")!, /^text\/markdown/);
  const text = await res.text();
  assert.match(text, new RegExp(knowledgeDate));
  assert.equal(new Set(fieldNotes.map((n) => n.slug)).size, fieldNotes.length);
  assert.equal(text.match(/^## /gm)?.length, fieldNotes.length);
  const api = await (
    await index(new Request("https://example.com/api/agent"))
  ).json();
  const url = api.resources.find(
    (r: { name: string }) => r.name === "knowledge",
  ).url;
  assert.equal(new URL(url).pathname, "/KNOWLEDGE.md");
  assert.ok((await directory().text()).includes(url));
  for (const note of fieldNotes) {
    assert.match(note.slug, /^[a-z0-9-]+$/);
    const id = "note." + note.slug;
    const evidence = searchEvidence(id);
    assert.equal(evidence.length, 1);
    const [item] = evidence;
    assert.equal(item.id, id);
    assert.equal(item.asOf, knowledgeDate);
    assert.equal(new URL(item.url).hash, "#" + note.slug);
    assert.ok(text.includes("[" + id + "](" + item.url + ")"));
    assert.ok(text.includes(note.summary) && text.includes(note.detail));
    assert.ok(item.excerpt.includes(note.summary));
    assert.ok(
      data.facts.some((f) => f.id === id && f.text.includes(note.detail)),
    );
    if (note.repo) assert.match(note.repo, /^[\w.-]+$/);
  }
  assert.deepEqual(searchEvidence("note.nonexistent"), []);
});

test("on-device evidence and the terminal WebMCP adapter identify the right FWD role and topic", async () => {
  const search = portfolioTools(portfolioToolFetch).find(
    (t) => t.name === "search_portfolio",
  )!;
  for (const [query, slug, answer] of [
    ["What did Kah Shin research at FWD?", "fwd-sentiment", /identity checks/],
    ["FWD Thai sentiment", "fwd-sentiment", /transformer/],
    ["Fi Chatbot WhatsApp", "fwd-whatsapp", /live support/],
    ["FWD VoiceBot testing", "fwd-voicebot", /replay/],
    ["FWD eKYC", "fwd-identity", /identity verification/],
    ["FWD inference on AWS", "fwd-inference", /AWS Lambda/],
    ["FWD intent recognition", "fwd-contract", /intent recognition/],
  ] as const) {
    const id = "note." + slug;
    const { view, answer: text } = localInsight(
      query,
      localView(query, original),
      data,
    );
    assert.match(text, answer, query);
    assert.equal(view.matches[0], id);
    assert.equal(view.spotlight, slug === "fwd-contract" ? "fwd" : "intern");
    assert.deepEqual(blocks(view).slice(0, 2), ["Career", "Sources"]);
    const surface = readSurface(updateSurface(view, text));
    assert.deepEqual(restoreView(JSON.stringify(surface.view)), surface.view);
    const result = (await search.execute({ query, limit: 1 })) as {
      data: { items: { id: string }[] };
    };
    assert.equal(result.data.items[0].id, id);
  }
  assert.ok(
    !searchFacts("Show FWD internship", data.facts).some(
      (f) => f.id === "note.fwd-contract",
    ),
  );
});

test("named projects retrieve field notes while explicit repository and PDF searches stay scoped", async () => {
  const encoder = await serverEncoder();
  for (const [q, id] of [
    ["Mindful Beans", "mindful-beans"],
    ["DoThi trip to Hanoi", "dothi"],
    ["Sundown design research", "sundown"],
    ["Mocha Docs retrieval", "mocha-docs"],
    ["Lychee AI origins", "lychee"],
    ["TruthStake", "truthstake"],
    ["Git Gud", "git-gud"],
    ["How did he build Layer?", "layer"],
    ["MelonSpeak", "melonspeak"],
  ]) {
    const results = searchFacts(q, data.facts, encoder);
    assert.ok(
      results.some((f) => f.id === "note." + id),
      q,
    );
  }
  for (const [q, type] of [
    ["Show the Layer GitHub repo", "GitHub"],
    ["FWD internship résumé", "Résumé"],
  ]) {
    const hits = searchFacts(q, data.facts, encoder);
    assert.ok(hits.length && hits.every((f) => f.type === type));
  }
});

test("only curated note IDs can survive A2UI and saved-layout validation", () => {
  const view = localView("FWD internship", original);
  for (const invalid of [
    "note.unlisted",
    "note../unknown",
    "note.fwd-voicebot?redirect=elsewhere",
  ]) {
    const forged = { ...view, matches: [invalid] };
    assert.throws(() => readSurface(updateSurface(forged, "test")));
    assert.equal(restoreView(JSON.stringify(forged)).matches, undefined);
  }
});
