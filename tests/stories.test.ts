import assert from "node:assert/strict";
import test from "node:test";
import { publicFacts, resumeFacts } from "../src/lib/insight-data";
import { localInsight } from "../src/lib/insight-search";
import { localView, readSurface, updateSurface } from "../src/lib/playground";
import { blocks, original, restoreView } from "../src/lib/view-plan";
import { jobs, skillAreas } from "../src/lib/resume-stories";
import { skills } from "../src/lib/skill-groups";
import { questionRefusal } from "../src/lib/terminal";

const projects = [
  {
    name: "DSAA_CA1",
    description: "Morse code translator",
    topics: [],
    stars: 0,
    language: "Python",
  },
];
const data = {
  projects,
  facts: publicFacts(projects),
  activity: null,
  recent: null,
};
const ask = (q: string) => localInsight(q, localView(q, original), data);

test("the skill browser groups every résumé entry once and retains its details", () => {
  const facts = resumeFacts().filter((fact) => fact.detail === "Skills");
  assert.equal(new Set(skills.map((area) => area.tab)).size, 7);
  for (const area of skills) {
    assert.equal(area.groups.length, 2, area.title);
    const entries = area.groups.flatMap((group) =>
      group.entries.map(({ name, detail }) =>
        detail ? name + " (" + detail + ")" : name,
      ),
    );
    const source = facts.find((fact) => fact.title === area.title);
    assert.deepEqual(
      entries.sort(),
      source?.text.split(" · ").sort(),
      area.title,
    );
  }
});

test("focused résumé panels survive both A2UI and saved view validation", () => {
  for (const [query, block, id, answer] of [
    ["Show me the FWD internship", "Career", "intern", /Fi Chatbot/],
    ["FWD experience", "Career", "fwd", /regional|Southeast Asia/],
    [
      "What did he study at Singapore Polytechnic?",
      "Education",
      "poly",
      /diploma/i,
    ],
    ["Show SUTD leadership", "Leadership", "sutd", /president/],
    ["Show the award nominations", "Achievements", "showcase", /5 nominations/],
    ["HackSingapore", "Achievements", "hack", /runner-up/],
    ["Show his DevOps skills", "Skills", "devops", /Terraform/],
    ["Walk me through DoThi AI", "CaseStudy", "dothi", /traffic/],
    ["What was his role in Sundown?", "CaseStudy", "sundown", /three seconds/],
  ] as const) {
    assert.equal(questionRefusal(query, true), null);
    const { view, answer: text } = ask(query);
    const result = readSurface(updateSurface(view, text));
    assert.equal(blocks(result.view)[0], block, query);
    assert.equal(result.view.spotlight, id);
    assert.equal(restoreView(JSON.stringify(result.view)).spotlight, id);
    assert.match(result.answer, answer);
  }
  const { view, answer } = ask("FWD role");
  const spoof = { ...view, spotlight: "https://example.com" };
  assert.equal(restoreView(JSON.stringify(spoof)).spotlight, undefined);
  const msg = updateSurface(view, answer);
  Object.assign(msg.updateComponents.components[0], {
    spotlight: spoof.spotlight,
  });
  assert.throws(() => readSurface(msg));
});

test("skill groups track the public résumé and the two FWD jobs remain distinct", () => {
  assert.deepEqual(
    skillAreas.map((a) => a.title),
    resumeFacts()
      .filter((f) => f.detail === "Skills" && f.title !== "Interests")
      .map((f) => f.title),
  );
  assert.equal(jobs.length, 6);
  assert.deepEqual(
    jobs.filter((j) => j.org === "FWD Group").map((j) => j.id),
    ["fwd", "intern"],
  );
  assert.match(jobs.find((j) => j.id === "apple")!.period, /March 2026/);
});

test("a general demo request opens the archive, while a named demo or README leads with the previewable source", () => {
  assert.equal(blocks(ask("Show live demos and READMEs").view)[0], "Archive");
  for (const q of [
    "Show the live demo for DSAA_CA1",
    "Open the README for DSAA_CA1",
    "Show the Morse live demo",
  ]) {
    const { view } = ask(q);
    assert.equal(blocks(view)[0], "Sources", q);
    assert.equal(view.matches?.[0], "repo.DSAA_CA1");
  }
});
