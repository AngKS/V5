import test from "node:test";
import assert from "node:assert/strict";
import {
  needleChoice,
  routeQuestion,
  type Inference,
} from "../src/lib/needle-routing";
import {
  decisionView,
  decisionSchema,
  localView,
  readSurface,
  updateSurface,
} from "../src/lib/playground";
import { blocks, original, restoreView } from "../src/lib/view-plan";
import { checkRouting } from "../src/lib/check-routing";

const profile = { layout: 0, project: 0, focus: -1 };
const sure = { name: "show_resume", confidence: 0.91 };
const unsure = { name: "show_business_results", confidence: 0.38 };
const request = "How was Sundown built?";

test("preview check counts exactly one live handoff, detects missing configuration and rejects malformed updates", async () => {
  for (const [res, expected] of [
    [Response.json(updateSurface(profile, "A valid answer.")), /^Passed/],
    [
      Response.json(updateSurface(profile, "A cached prefix."), {
        headers: { "X-Prompt-Cache-Tokens": '{"read":4500,"write":0}' },
      }),
      /read 4500 tokens and wrote 0/,
    ],
    [
      new Response("The Q&A uplink isn't connected yet.", { status: 503 }),
      /not configured/,
    ],
    [Response.json({ html: "unsafe" }), /Invalid A2UI/],
  ] as const) {
    const sent: string[] = [];
    const message = await checkRouting(
      async (q) => (q === request ? unsure : sure),
      new AbortController().signal,
      () => {},
      async (url, init) => {
        assert.equal(url, "/api/terminal");
        sent.push(JSON.parse(String(init?.body)).question);
        return res;
      },
    );
    assert.deepEqual(sent, [request]);
    assert.match(message, expected);
  }
});

test("only one confident compatible Needle route is accepted", () => {
  assert.equal(needleChoice(sure), 0);
  assert.equal(needleChoice({ ...sure, confidence: 0.6 }), 0);
  for (const result of [
    unsure,
    { ...sure, confidence: NaN },
    { ...sure, confidence: 0.59 },
    { ...sure, name: null },
    { ...sure, name: "send_email" },
  ]) {
    assert.equal(needleChoice(result), -1);
  }
});

test("every typed message waits for Needle and only an uncertain decision requests an answer", async () => {
  for (const result of [sure, unsure, null] as (Inference | null)[]) {
    const events: string[] = [];
    const input = result === sure ? "show me your resume" : request;
    const response = await routeQuestion(
      input,
      original,
      new AbortController().signal,
      async (q) => {
        assert.equal(q, input);
        events.push("infer");
        return result;
      },
      (event) => events.push(event),
      async (url, init) => {
        events.push("request");
        assert.equal(url, "/api/terminal");
        assert.deepEqual(JSON.parse(init?.body as string), {
          question: request,
        });
        return Response.json(
          updateSurface(
            { layout: 1, project: 1, focus: -1 },
            "Sundown uses Bluetooth beacons.",
          ),
        );
      },
    );
    assert.deepEqual(
      events,
      result === sure
        ? ["infer", "needle_decision"]
        : result === unsure
          ? ["infer", "llm_handoff", "request", "llm_success"]
          : ["infer", "needle_unavailable"],
    );
    assert.equal(
      blocks(response.view)[0],
      result === sure ? "Career" : result === null ? "CaseStudy" : "Work",
    );
    if (result === null) assert.equal(response.view.spotlight, "sundown");
  }
});

test("failed handoffs use a local layout and cannot inject components", async () => {
  const forged = updateSurface(profile, "text");
  forged.updateComponents.components[1].component = "ForeignHTML";
  assert.throws(() => readSurface(forged));
  for (const reply of [
    new Response(null, { status: 429 }),
    Response.json(forged),
  ]) {
    const events: string[] = [];
    const response = await routeQuestion(
      request,
      original,
      new AbortController().signal,
      async () => unsure,
      (event) => events.push(event),
      async () => reply,
    );
    assert.deepEqual(events, ["llm_handoff", "llm_failed"]);
    assert.ok(response.notice);
    assert.equal(response.view.project, 1);
  }
});

test("cancellation during Needle never discloses the question or changes usage", async () => {
  const controller = new AbortController();
  const events: string[] = [];
  await assert.rejects(
    routeQuestion(
      request,
      original,
      controller.signal,
      async () => {
        controller.abort();
        return unsure;
      },
      (e) => events.push(e),
      async () => assert.fail("must not send"),
    ),
  );
  assert.deepEqual(events, []);
});

test("valid A2UI order and article selection survive restore without persisting questions", () => {
  const decision = decisionSchema.parse({
    profile: "Engineering manager",
    project: "Sundown",
    repository: "Layer",
    priorities: ["Writing", "Repos", "Writing"],
    stories: [2, 0],
    answer: "Anything",
  });
  const { view } = readSurface(
    updateSurface(decisionView(decision), decision.answer),
  );
  assert.deepEqual(blocks(view).slice(0, 2), ["Writing", "Repos"]);
  assert.deepEqual(
    restoreView(JSON.stringify({ ...view, query: "private" })),
    view,
  );
  assert.deepEqual(view.stories, [2, 0]);
  assert.equal(blocks(localView("Read his blog", profile, 3))[0], "Writing");
  assert.equal(blocks(localView("Show Git Gud", profile))[0], "Repos");
});
