import assert from "node:assert/strict";
import { test } from "node:test";
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { fieldNotes } from "../src/content/knowledge";
import Knowledge, { config, getStaticProps } from "../src/pages/knowledge";

test("Field notes works without hydration on desktop and mobile", () => {
  assert.equal(config.unstable_runtimeJS, false);
  const html = renderToStaticMarkup(createElement(Knowledge, { script: "" }));
  const contents = html.match(/<ol>[\s\S]*?<\/ol>/g) ?? [];
  assert.equal(contents.length, 2);
  for (const { slug } of fieldNotes) {
    assert.ok(html.includes(`<article id="${slug}"`));
    for (const list of contents) assert.ok(list.includes(`href="#${slug}"`));
  }
  assert.ok(html.includes('<details class="field-mobile-index">'));
  assert.ok(html.includes('href="/playground"'));
});

test("Field notes keeps Speed Insights and only diagnoses delays on previews", async () => {
  const prior = process.env.VERCEL_ENV;
  try {
    for (const environment of ["production", "preview"]) {
      process.env.VERCEL_ENV = environment;
      const {
        props: { script },
      } = await getStaticProps();
      assert.match(script, /_vercel\/speed-insights\/script\.js/);
      assert.doesNotMatch(script, /<\/script|__NEXT_DATA__|react-dom/i);
      assert.equal(
        script.includes("Field notes input delay"),
        environment === "preview",
      );
    }
  } finally {
    if (prior === undefined) delete process.env.VERCEL_ENV;
    else process.env.VERCEL_ENV = prior;
  }
});
