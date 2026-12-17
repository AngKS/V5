import test from "node:test";
import assert from "node:assert/strict";
import { projectWebsite, settleSheet, standaloneDemo } from "../src/lib/demos";
import { repoIndex, sources } from "../src/lib/view-plan";

test("the Streamlit launch link is limited to Streamlit hosts", () => {
  assert.ok(standaloneDemo("https://angks-sutd-ctd.streamlit.app/"));
  assert.equal(standaloneDemo("https://angks.github.io/DSAA_CA1/"), false);
  assert.equal(
    standaloneDemo("https://demo.streamlit.app.example.org/"),
    false,
  );
  assert.equal(standaloneDemo(null), false);
});

test("use GitHub Website values, normalizing bare hostnames and HTTP to HTTPS", () => {
  assert.equal(
    projectWebsite(" lychee-ai.netlify.app "),
    "https://lychee-ai.netlify.app/",
  );
  assert.equal(
    projectWebsite("http://bed-react-store.netlify.app"),
    "https://bed-react-store.netlify.app/",
  );
  const url = "https://angks.github.io/Workshop/?tab=recent#examples";
  assert.equal(projectWebsite(url), url);
  for (const value of [
    null,
    undefined,
    "",
    " ",
    "no url",
    "/demo",
    "//example.com",
    "javascript:alert(1)",
    "data:text/html,hello",
    "ftp://example.org",
    "https://user:pass@example.org",
    "http://localhost",
    "127.0.0.1",
    "https://[::1]/",
    "https://demo.local",
  ])
    assert.equal(projectWebsite(value), null);
});
test("a slow drag sets the height, a flick snaps or dismisses and a tap keeps the sheet", () => {
  assert.equal(settleSheet(80.4, -65, -0.2), 80);
  assert.equal(settleSheet(55, 110, 0.2), 55);
  assert.equal(settleSheet(80, -58, -0.75), 100);
  assert.equal(settleSheet(90, 60, 1), 0);
  assert.equal(settleSheet(71, 3, 2), 71);
  assert.equal(settleSheet(26, 220, 0.2), 32);
  assert.equal(settleSheet(18, 300, 0.2), 0);
});
test("the guide chooses the requested repository without treating a generic request as ReQuest", () => {
  assert.equal(
    sources[repoIndex("Git Gud")].repo,
    "SUTD-Git-Gud-2026-Workshop",
  );
  assert.equal(sources[repoIndex("ESP32")].repo, "SUTD-ReQuest");
  assert.equal(repoIndex("I have a request"), -1);
});
