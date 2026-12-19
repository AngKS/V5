import assert from "node:assert/strict";
import test from "node:test";
import { GET as markdown } from "../src/app/KNOWLEDGE.md/route";
import { GET as index } from "../src/app/api/agent/route";
import { GET as directory } from "../src/app/llms.txt/route";
import {
  fieldNotes,
  focusedNoteSlugs,
  knowledgeDate,
  noteRepository,
} from "../src/content/knowledge";
import { searchEvidence } from "../src/lib/agent-tool-data";
import { publicFacts } from "../src/lib/insight-data";
import { localInsight, searchFacts } from "../src/lib/insight-search";
import { serverEncoder } from "../src/lib/insights-server";
import { localView, readSurface, updateSurface } from "../src/lib/playground";
import { blocks, original, restoreView } from "../src/lib/view-plan";
import { questionRefusal } from "../src/lib/terminal";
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
    assert.deepEqual(blocks(view).slice(0, 2), [
      "Career",
      ["fwd-inference", "fwd-voicebot", "fwd-whatsapp"].includes(slug)
        ? "Implementation"
        : "Sources",
    ]);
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

test("engineering questions find the same specific account on device and through agent search", async () => {
  const encode = await serverEncoder();
  for (const [query, slug, expected] of [
    [
      "How did Lychee reduce database writes?",
      "lychee-storage",
      /23-turn chat/,
    ],
    ["Lychee AI benchmarks", "lychee-decisions", /141 steps/],
    ["Lychee WebGPU", "lychee-webgpu", /50 of 54/],
    ["Lychee tool routing", "lychee-routing", /18 browser scenarios/],
    ["Lychee startup", "lychee-startup", /JavaScript/],
    ["Lychee service worker", "lychee-background", /six-minute/],
    ["National Service photo segmentation", "service-vision", /SegFormer/],
    ["Army forms dashboard", "service-forms", /Vue/],
    ["MINDEF cloud migration", "service-cloud", /gradual/],
    ["PDFs in the army", "service-pdf", /standard form/],
    ["NDP robotics", "ndp-robotics", /packing lines/],
    ["Snap and Solve", "snap-and-solve", /two-player/],
    ["Computer vision workshop", "vision-workshop", /11 Python exercises/],
    ["Deep learning workshop", "deep-learning-workshop", /CIFAR-10/],
    ["MCP workshop", "mcp-workshop", /description/],
    ["SUTD AI agents workshop", "agents-workshop", /five AI agents/],
    ["SUTD AI project gallery", "project-publishing", /reviewed/],
    ["Builder's Lodge", "builders-lodge", /Sandbox/],
    ["SUTD AI WebMCP", "webmcp", /permission/],
    ["Pose controls", "pose-controls", /webcam/],
  ] as const) {
    assert.equal(questionRefusal(query, true), null, query);
    const id = "note." + slug;
    assert.equal(searchEvidence(query)[0]?.id, id, query);
    for (const model of [undefined, encode]) {
      const result = localInsight(
        query,
        localView(query, original),
        data,
        model,
      );
      const { view, answer } = readSurface(
        updateSurface(result.view, result.answer),
      );
      assert.equal(view.matches?.[0], id, query);
      const visual = fieldNotes.find((note) => note.slug === slug)?.panel;
      assert.ok(visual, query);
      assert.equal(blocks(view)[0], visual, query);
      assert.ok(!blocks(view).includes("Sources"), query);
      assert.match(answer, expected, query);
    }
  }
});

test("public teaching resources link to the correct GitHub owner and preserve citation scope", async () => {
  const text = await markdown().text();
  for (const note of fieldNotes) {
    const id = "note." + note.slug;
    assert.equal(searchEvidence(id)[0].truncated, false, id);
    if (note.sutdRepo) {
      assert.ok(
        text.includes(
          "https://github.com/SUTD-AI-Interest-Group/" + note.sutdRepo,
        ),
      );
      assert.ok(!text.includes("https://github.com/AngKS/" + note.sutdRepo));
    }
    if (note.subject === "National Service") {
      assert.equal(noteRepository(note), undefined);
    }
  }
  assert.ok(
    !searchFacts("Lychee AI on GitHub", data.facts).some(
      (f) => f.type === "Field note",
    ),
  );
  assert.ok(
    !searchFacts("National Service résumé", data.facts).some(
      (f) => f.type === "Field note",
    ),
  );
});

test("leading a technical team stays distinct from leading a student programme", async () => {
  const encoder = await serverEncoder();
  for (const query of [
    "Where did he lead a team of eight?",
    "What did he lead in the army?",
  ]) {
    assert.match(searchFacts(query, data.facts, encoder)[0].title, /MINDEF/);
  }
  const query = "Show SUTD leadership";
  const { view } = localInsight(
    query,
    localView(query, original),
    data,
    encoder,
  );
  assert.deepEqual(blocks(view).slice(0, 2), ["Leadership", "Lessons"]);
  assert.equal(view.matches?.[0], "note.builders-lodge");
});

test("visual sections stay bound to their evidence through A2UI, shuffle order and restore", () => {
  const matches = [
    "note.lychee-routing",
    "note.service-cloud",
    "note.builders-lodge",
  ];
  const oldView = {
    layout: 1,
    project: 0,
    focus: -1,
    matches,
    order: ["Sources"] as const,
  };
  const view = restoreView(JSON.stringify(oldView));
  const updated = updateSurface(view, "Example");
  const order = ["Benchmarks", "Implementation", "Lessons"];
  assert.deepEqual(
    updated.updateComponents.components.slice(1, 4).map((n) => n.component),
    order,
  );
  const restored = readSurface(updated).view;
  assert.deepEqual(blocks(restored).slice(0, 3), order);
  assert.deepEqual(restoreView(JSON.stringify(restored)), restored);
  const forged = structuredClone(updated);
  Object.assign(forged.updateComponents.components[0], { matches: ["cv.1"] });
  assert.throws(() => readSurface(forged));
  assert.ok(
    !blocks({
      ...view,
      order: ["Benchmarks"],
      matches: ["note.fwd-identity"],
    }).includes("Benchmarks"),
  );
  const mixed = {
    ...restored,
    matches: ["note.lychee-webgpu", "repo.Layer", "note.lychee-routing"],
  };
  assert.deepEqual(
    blocks(mixed).filter((b) => order.includes(b) || b === "Sources"),
    ["Benchmarks", "Sources"],
  );
});

test("the Field notes shortcut opens each visual once and still respects named subjects", () => {
  for (const [query, expected] of [
    ["Show field notes", ["Benchmarks", "Implementation", "Lessons"]],
    [
      "Show these new field notes, especially the benchmarks, technical implementations and learnings",
      ["Benchmarks", "Implementation", "Lessons"],
    ],
    [
      "Show benchmarks, technical implementations and learnings",
      ["Benchmarks", "Implementation", "Lessons"],
    ],
    ["Show me technical implementations", ["Implementation"]],
    ["What did he learn?", ["Lessons"]],
    ["Show Lychee field notes", ["Benchmarks", "Implementation"]],
    ["Chart the Lychee AI benchmarks", ["Benchmarks"]],
  ] as const) {
    assert.equal(questionRefusal(query, true), null, query);
    const { view } = localInsight(query, localView(query, original), data);
    assert.deepEqual(blocks(view).slice(0, expected.length), expected, query);
    assert.ok(!blocks(view).includes("Sources"));
  }
  for (const q of [
    "What did he learn at school?",
    "Sundown benchmarks",
    "Needle benchmarks",
    "Show field notes on Mocha Docs",
    "lessons from Sundown",
  ])
    assert.deepEqual(focusedNoteSlugs(q), [], q);
  assert.equal(
    focusedNoteSlugs("What did he learn at SUTD AI workshops?")[0],
    "vision-workshop",
  );
});
