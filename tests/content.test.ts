import { test } from "node:test";
import assert from "node:assert/strict";
import {
  fetchWriting as getWriting,
  createWritingReader,
  parseWritingFeed,
  type Writing,
} from "../src/lib/content";

test("Medium previews extract covers and readable, bounded excerpts from RSS", async () => {
  const articles =
    await parseWritingFeed(`<rss version="2.0" xmlns:content="http://purl.org/rss/1.0/modules/content/"><channel><title>Stories</title>
    <item><title>Building &amp; learning</title><link>https://medium.com/@example/building</link><content:encoded><![CDATA[
      <h3>Building &amp; learning</h3><img src="https://example.com/pixel" width="1" height="1" />
      <img src="javascript:alert(1)" /><img src='https://cdn-images-1.medium.com/cover.jpg?a=1&amp;b=2' />
      <p>A <strong>small</strong> experiment &amp; a useful lesson.</p>
    ]]></content:encoded></item>
    <item><title>No cover</title><link>https://medium.com/@example/plain</link><description><![CDATA[<p>${"A longer observation about building things. ".repeat(12)}</p>]]></description></item>
    <item><title>Duplicate</title><link>https://medium.com/@example/plain</link></item>
    <item><title>Unsafe</title><link>javascript:alert(1)</link></item>
    <item><title>Credentials</title><link>https://user:password@example.com/story</link></item>
    </channel></rss>`);
  assert.equal(articles.length, 2);
  assert.equal(
    articles[0].cover,
    "https://cdn-images-1.medium.com/cover.jpg?a=1&b=2",
  );
  assert.equal(articles[0].excerpt, "A small experiment & a useful lesson.");
  assert.equal(articles[0].date, "On Medium");
  assert.equal(articles[1].cover, null);
  assert.ok(articles[1].excerpt.length <= 201);
  assert.ok(articles[1].excerpt.endsWith("…"));
  assert.ok(!articles[1].excerpt.includes("<p>"));
});

test("known Medium stories use the edited excerpt with or without feed tracking", async () => {
  const url =
    "https://medium.com/@bleb/rebuilding-my-personal-potfolio-site-20072b60bcc3";
  for (const suffix of ["", "?source=rss"]) {
    const [article] = await parseWritingFeed(
      `<rss version="2.0"><channel><title>Writing</title><item><title>Portfolio</title><link>${url}${suffix}</link><description>Kah Shin Ang - AI, Computer Vision &amp; Infrastructure</description></item></channel></rss>`,
    );
    assert.equal(article.url, url + suffix);
    assert.match(
      article.excerpt,
      /^My portfolio had stopped keeping up with me\./,
    );
  }
});

test("writing readers coalesce concurrent calls and retry failed feeds promptly", async () => {
  let time = 0,
    calls = 0;
  let release!: (value: Writing) => void;
  const read = createWritingReader(
    async () => {
      calls++;
      return new Promise<Writing>((resolve) => {
        release = resolve;
      });
    },
    () => time,
  );
  const first = read("https://medium.com/@bleb");
  const second = read("https://medium.com/@bleb");
  assert.equal(calls, 1);
  release({
    url: "https://medium.com/@bleb",
    articles: [],
    availability: "unavailable",
  });
  assert.deepEqual(await first, await second);
  time = 14_999;
  await read("https://medium.com/@bleb");
  assert.equal(calls, 1);
  time = 15_001;
  const retry = read("https://medium.com/@bleb");
  assert.equal(calls, 2);
  release({
    url: "https://medium.com/@bleb",
    articles: [],
    availability: "empty",
  });
  await retry;
  time = 74_000;
  assert.equal((await read("https://medium.com/@bleb")).availability, "empty");
  assert.equal(calls, 2);
  const other = read("https://medium.com/@another");
  assert.equal(calls, 3);
  release({
    url: "https://medium.com/@another",
    articles: [],
    availability: "empty",
  });
  assert.equal((await other).url, "https://medium.com/@another");
});

test("Medium carousel includes more than three stories, bounded to ten", async () => {
  const xml = `<rss version="2.0"><channel><title>Stories</title>${Array.from({ length: 12 }, (_, index) => `<item><title>Story ${index}</title><link>https://medium.com/@example/story-${index}</link></item>`).join("")}</channel></rss>`;
  const articles = await parseWritingFeed(xml);
  assert.equal(articles.length, 10);
  assert.equal(articles[9].title, "Story 9");
  assert.equal(articles[9].excerpt, "");
});

test("content integrations tolerate outages and validate external input", async () => {
  const originalFetch = globalThis.fetch;
  const originalProfile = process.env.MEDIUM_PROFILE_URL;
  try {
    delete process.env.MEDIUM_PROFILE_URL;
    globalThis.fetch = async (url) => {
      assert.equal(url, "https://medium.com/feed/@bleb");
      return new Response(
        '<rss version="2.0"><channel><title>Default feed</title></channel></rss>',
      );
    };
    assert.equal((await getWriting()).url, "https://medium.com/@bleb");
    process.env.MEDIUM_PROFILE_URL = "";
    assert.deepEqual(await getWriting(), {
      url: null,
      articles: [],
      availability: "not_configured",
    });
    process.env.MEDIUM_PROFILE_URL = "https://medium.com.evil.example/@someone";
    assert.deepEqual(await getWriting(), {
      url: null,
      articles: [],
      availability: "invalid_configuration",
    });
    globalThis.fetch = async () => {
      throw new Error("Offline");
    };
    process.env.MEDIUM_PROFILE_URL = "https://medium.com/@bleb";
    const fallback = await getWriting();
    assert.equal(fallback.availability, "unavailable");
    assert.equal(fallback.snapshotAsOf, "2026-11-11");
    assert.equal(
      fallback.articles[0].title,
      "Rebuilding MY! Personal Portfolio Site",
    );
    process.env.MEDIUM_PROFILE_URL = "https://medium.com/@example";
    assert.deepEqual(await getWriting(), {
      url: "https://medium.com/@example",
      articles: [],
      availability: "unavailable",
    });
    globalThis.fetch = async () =>
      new Response(
        '<rss version="2.0"><channel><title>Test</title><item><title>A real article</title><link>https://medium.com/@example/story</link><pubDate>Tue, 03 Nov 2026 00:00:00 GMT</pubDate></item><item><title>Unsafe link</title><link>javascript:alert(1)</link></item></channel></rss>',
      );
    const writing = await getWriting();
    assert.equal(writing.articles.length, 1);
    assert.equal(writing.availability, "available");
    assert.equal(writing.articles[0].title, "A real article");
    assert.equal(writing.articles[0].date, "Nov 2026");
    globalThis.fetch = async () =>
      new Response(
        '<rss version="2.0"><channel><title>Empty</title></channel></rss>',
      );
    assert.equal((await getWriting()).availability, "empty");
    globalThis.fetch = async () => new Response("invalid xml");
    assert.equal((await getWriting()).availability, "unavailable");
    assert.equal((await getWriting()).articles.length, 0);
  } finally {
    globalThis.fetch = originalFetch;
    if (originalProfile === undefined) delete process.env.MEDIUM_PROFILE_URL;
    else process.env.MEDIUM_PROFILE_URL = originalProfile;
  }
});
