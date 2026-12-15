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
