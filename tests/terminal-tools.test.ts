import test from "node:test";
import assert from "node:assert/strict";
import { portfolioToolFetch, terminalTools } from "../src/lib/terminal-tools";
import { portfolioTools } from "../src/lib/webmcp";

test("terminal exposes exactly the site's WebMCP definitions and public profile handler", async () => {
  const tools = terminalTools();
  assert.deepEqual(
    Object.keys(tools),
    portfolioTools().map((tool) => tool.name),
  );
  const profile = await tools.get_portfolio_profile.execute!(
    {},
    { toolCallId: "test", messages: [], context: {} },
  );
  assert.equal((profile as { name: string }).name, "Kah Shin Ang");
  const invalid = await tools.get_portfolio_profile.execute!(
    { url: "https://evil.example" },
    { toolCallId: "test", messages: [], context: {} },
  );
  assert.ok("error" in (invalid as object));
});

test("server tool dispatcher cannot target arbitrary URLs, routes, methods or resources", async () => {
  for (const path of [
    "https://evil.example",
    "https://www.thatasiandude.com/api/agent?resource=profile",
    "//evil.example",
    "/api/terminal",
    "/resume.pdf",
    "/api/agent?resource=terminalInstructions",
    "/api/agent?resource=profile&url=https://evil.example",
    "/api/projects?page=0&pageSize=100",
  ])
    await assert.rejects(portfolioToolFetch(path));
  const result = await portfolioToolFetch("/api/projects?page=2001&pageSize=3");
  assert.equal(result.status, 400);
  await assert.rejects(
    portfolioToolFetch("/api/agent?resource=profile", { method: "POST" }),
  );
  const signal = AbortSignal.abort();
  await assert.rejects(
    portfolioToolFetch("/api/agent?resource=profile", { signal }),
  );
});

test("lookup budget is per question and enforced before execution", async () => {
  const tools = terminalTools();
  for (let i = 0; i < 6; i++) {
    const value = await tools.get_portfolio_profile.execute!(
      {},
      { toolCallId: String(i), messages: [], context: {} },
    );
    assert.equal((value as { name: string }).name, "Kah Shin Ang");
  }
  const value = await tools.get_portfolio_contact.execute!(
    {},
    { toolCallId: "7", messages: [], context: {} },
  );
  assert.match((value as { error: string }).error, /limit reached/);
  const fresh = await terminalTools().get_portfolio_profile.execute!(
    {},
    { toolCallId: "fresh", messages: [], context: {} },
  );
  assert.equal((fresh as { name: string }).name, "Kah Shin Ang");
});

test("contact tool exposes the complete public PDF text and matching document hash", async () => {
  const { createHash } = await import("node:crypto");
  const { readFile } = await import("node:fs/promises");
  const pdf = await readFile(new URL("../public/resume.pdf", import.meta.url));
  const response = await portfolioToolFetch("/api/agent?resource=contact");
  const contact = await response.json();
  assert.equal(contact.resume, "https://www.thatasiandude.com/resume.pdf");
  assert.equal(contact.resumeContents.source, contact.resume);
  assert.equal(
    contact.resumeContents.sha256,
    createHash("sha256").update(pdf).digest("hex"),
    "Run npm run resume:extract after replacing the PDF",
  );
  assert.equal(contact.resumeContents.pages, 2);
  assert.match(contact.resumeContents.text, /PROFESSIONAL SUMMARY/);
  assert.match(contact.resumeContents.text, /Mocha Docs/);
  assert.match(contact.resumeContents.text, /TECHNICAL SKILLS/);
  const result = await terminalTools().get_portfolio_contact.execute!(
    {},
    { toolCallId: "resume", messages: [], context: {} },
  );
  assert.deepEqual(result, contact);
  assert.ok(
    JSON.stringify(result).length < 16000,
    "Resume must fit the model tool budget",
  );
});
