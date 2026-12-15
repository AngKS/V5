import test from "node:test";
import assert from "node:assert/strict";
import { GET } from "../src/app/api/agent-tools/route";
import { GET as index } from "../src/app/api/agent/route";
import { portfolioTools } from "../src/lib/webmcp";
import { portfolioToolFetch, terminalTools } from "../src/lib/terminal-tools";
import {
  agentToolContracts,
  validateToolInput,
} from "../src/lib/agent-tool-contracts";
import { filterProjects, resumeSection } from "../src/lib/agent-tool-data";
import type { Project } from "../src/lib/projects";
const request = (tool: string, input: unknown = {}) =>
  new Request(
    `https://www.thatasiandude.com/api/agent-tools?${new URLSearchParams({ tool, input: JSON.stringify(input) })}`,
  );

test("new contracts reject unknown fields, arrays, bad enums and invalid bounds at both entry points", async () => {
  for (const [name, input] of [
    ["search_portfolio", {}],
    ["search_portfolio", { query: "a" }],
    ["search_portfolio", { query: "AWS", limit: 7 }],
    ["search_portfolio", { query: "AWS", page: -1 }],
    ["search_portfolio", { query: "AWS", page: "1" }],
    ["get_portfolio_resume", { section: "secrets" }],
    ["get_portfolio_guide", []],
    ["get_portfolio_guide", null],
    ["find_portfolio_projects", { url: "https://evil.example" }],
    ["find_portfolio_projects", { language: " " }],
  ] as const) {
    assert.ok(validateToolInput(name, input));
    const response = await GET(request(name, input));
    assert.equal(response.status, 400);
    assert.equal((await response.json()).code, "INVALID_ARGUMENT");
    const tool = portfolioTools(async () => {
      throw new Error("Must not fetch");
    }).find((tool) => tool.name === name)!;
    const result = await tool.execute(input as Record<string, unknown>);
    assert.equal((result as { code: string }).code, "INVALID_ARGUMENT");
  }
  assert.equal((await GET(request("unknown"))).status, 400);
  assert.equal(
    (
      await GET(
        new Request(
          "https://example.com/api/agent-tools?tool=get_portfolio_guide&tool=get_portfolio_resume",
        ),
      )
    ).status,
    400,
  );
});

test("resume sections retain exact evidence without unrelated sections", async () => {
  const text = resumeSection("skills");
  assert.match(text, /TECHNICAL SKILLS/);
  assert.doesNotMatch(text, /PROFESSIONAL SUMMARY/);
  assert.match(resumeSection("experience"), /Mocha Docs/);
  assert.doesNotMatch(resumeSection("experience"), /RELEVANT PROJECTS/);
  const result = await (
    await GET(request("get_portfolio_resume", { section: "skills" }))
  ).json();
  assert.equal(result.status, "ok");
  assert.equal(result.data.text, text);
  assert.match(result.data.source, /\/resume.pdf$/);
  assert.equal(result.data.sha256.length, 64);
});

test("only fixed public agent resources are shared-cacheable", async () => {
  for (const name of ["get_portfolio_resume", "get_portfolio_guide"]) {
    const response = await GET(request(name));
    assert.equal(
      response.headers.get("cache-control"),
      "public, max-age=60, s-maxage=300",
    );
  }
  for (const [name, input] of [
    ["search_portfolio", { query: "AWS" }],
    ["get_portfolio_resume", { section: "invalid" }],
  ] as const) {
    const response = await GET(request(name, input));
    assert.equal(response.headers.get("cache-control"), "no-store");
  }
});

test("search yields cited evidence, stable pagination, and explicit empty results", async () => {
  const run = async (input: object) =>
    (await GET(request("search_portfolio", input))).json();
  const first = await run({ query: "AWS", limit: 1 });
  assert.equal(first.status, "ok");
  assert.equal(first.data.items.length, 1);
  assert.ok(first.data.items[0].url.startsWith("https://"));
  assert.ok(first.data.items[0].asOf);
  assert.ok(first.data.items[0].excerpt.length <= 600);
  assert.equal(first.data.nextPage, 1);
  const second = await run({ query: "AWS", limit: 1, page: 1 });
  assert.notEqual(first.data.items[0].id, second.data.items[0].id);
  const empty = await run({ query: "zzzz-no-match-zzzz" });
  assert.equal(empty.status, "empty");
  assert.equal(empty.data.nextPage, null);
  assert.equal(empty.data.total, 0);
});

test("project filtering combines exact names, language and all query keywords", () => {
  const projects: Project[] = [
    {
      repo: "alpha",
      description: "AI browser assistant",
      language: "TypeScript",
      stars: 2,
      url: "https://github.com/AngKS/alpha",
      activity: null,
      activitySource: "none",
    },
    {
      repo: "beta",
      description: "AI model",
      language: "Python",
      stars: 1,
      url: "https://github.com/AngKS/beta",
      activity: null,
      activitySource: "none",
    },
  ];
  assert.deepEqual(
    filterProjects(projects, {
      language: "typescript",
      query: "AI browser",
    }).map((p) => p.repo),
    ["alpha"],
  );
  assert.equal(filterProjects(projects, { repo: "ALPHA" }).length, 1);
  assert.equal(
    filterProjects(projects, { repo: "https://evil.example" }).length,
    0,
  );
});

test("discovery and server adapter expose the same new tools without opening arbitrary access", async () => {
  const manifest = await (
    await index(new Request("https://www.thatasiandude.com/api/agent"))
  ).json();
  assert.deepEqual(
    manifest.tools.map((tool: { name: string }) => tool.name),
    portfolioTools().map((tool) => tool.name),
  );
  for (const name of [
    "get_portfolio_guide",
    "get_portfolio_resume",
    "search_portfolio",
  ]) {
    const args = name === "search_portfolio" ? { query: "AWS" } : {};
    const response = await portfolioToolFetch(
      `/api/agent-tools?${new URLSearchParams({ tool: name, input: JSON.stringify(args) })}`,
    );
    assert.equal(response.status, 200);
    const result = await terminalTools()[name].execute!(args, {
      toolCallId: name,
      messages: [],
      context: {},
    });
    assert.equal((result as { status: string }).status, "ok");
    assert.ok(JSON.stringify(result).length < 16000);
  }
  await assert.rejects(
    portfolioToolFetch("/api/agent-tools?tool=arbitrary_fetch&input={}"),
  );
});

test("browser readers reject malformed and oversized responses and arrays as arguments", async () => {
  for (const response of [
    new Response("<html>no</html>", {
      headers: { "content-type": "text/html" },
    }),
    Response.json("wrong shape"),
    Response.json({ value: "x".repeat(65000) }),
  ]) {
    const tool = portfolioTools(async () => response)[0];
    const result = await tool.execute({});
    assert.ok("error" in (result as object));
  }
  let fetched = false;
  const tool = portfolioTools(async () => {
    fetched = true;
    return Response.json({});
  })[0];
  await tool.execute([] as unknown as Record<string, unknown>);
  assert.equal(fetched, false);
});
