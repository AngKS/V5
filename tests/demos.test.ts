import test from "node:test";
import assert from "node:assert/strict";
import { demos, findDemo, standalone } from "../src/lib/demos";
import { repoIndex, sources } from "../src/lib/view-plan";

test("preview URLs are reviewed GitHub Pages paths and repository IDs are unique", () => {
  assert.equal(new Set(demos.map((d) => d.repo)).size, demos.length);
  for (const demo of demos) {
    assert.equal(findDemo(demo.repo), demo);
    assert.equal(demo.url, "https://angks.github.io/" + demo.repo + "/");
  }
});

test("arbitrary URLs and unsupported repositories cannot create frames", () => {
  for (const key of [
    "https://example.org",
    "BED-Workshop/../",
    "V5",
    "constructor",
    "__proto__",
  ]) {
    assert.equal(findDemo(key), undefined);
    assert.equal(standalone(key), undefined);
  }
  assert.equal(findDemo("BED-React-Store"), undefined);
  assert.equal(
    standalone("BED-React-Store"),
    "https://bed-react-store.netlify.app/",
  );
});

test("the guide points to the right demos without confusing a generic request with ReQuest", () => {
  for (const [query, name] of [
    ["Git Gud", "Git Gud"],
    ["ESP32", "ReQuest"],
    ["SUTD-ReQuest", "ReQuest"],
    ["ReQuest", "ReQuest"],
  ]) {
    assert.equal(findDemo(sources[repoIndex(query)].repo)?.name, name);
  }
  assert.equal(repoIndex("I have a request"), -1);
});
