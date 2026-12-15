import { test } from "node:test";
import assert from "node:assert/strict";
import { createProjectBuffer } from "../src/lib/project-buffer";
import type { ProjectPage } from "../src/lib/projects";

function batch(page: number, total = 8): ProjectPage {
  return {
    page,
    pageSize: 3,
    total,
    approximate: false,
    items: Array.from(
      { length: Math.max(0, Math.min(3, total - page * 3)) },
      (_, i) => ({
        repo: `project-${page * 3 + i}`,
        url: `https://github.com/AngKS/project-${page * 3 + i}`,
        description: "Public project",
        language: "TypeScript",
        stars: 0,
        activity: null,
        activitySource: "none" as const,
      }),
    ),
  };
}

test("all server-rendered projects are immediately reusable on mobile and desktop", async () => {
  const buffer = createProjectBuffer(batch(0), async () => {
    assert.fail("Seeded pages must not fetch");
  });
  for (let page = 0; page < 3; page++) {
    const result = await buffer.load(page, 1);
    assert.equal(result.items[0].repo, `project-${page}`);
    assert.equal(result.page, page);
    assert.equal(result.pageSize, 1);
  }
  await buffer.prefetch(0, 1);
  assert.equal((await buffer.load(0, 3)).items.length, 3);
});

test("mobile lookahead batches three projects and deduplicates navigation joining a preload", async () => {
  const requests: string[] = [];
  let finish!: (response: Response) => void;
  const buffer = createProjectBuffer(batch(0), (url) => {
    requests.push(String(url));
    return new Promise((resolve) => {
      finish = resolve;
    });
  });
  const warm = buffer.prefetch(1, 1);
  const next = buffer.load(3, 1);
  const nextAgain = buffer.load(4, 1);
  assert.deepEqual(requests, ["/api/projects?page=1&pageSize=3"]);
  finish(Response.json(batch(1)));
  await warm;
  assert.equal((await next).items[0].repo, "project-3");
  assert.equal((await nextAgain).items[0].repo, "project-4");
  assert.equal((await buffer.load(5, 1)).items[0].repo, "project-5");
  assert.equal((await buffer.load(1, 3)).items.length, 3);
  assert.equal(requests.length, 1);
});

test("desktop preloads only two pages ahead and preserves the partial final batch", async () => {
  const requests: string[] = [];
  const buffer = createProjectBuffer(batch(0), async (url) => {
    requests.push(String(url));
    const page = Number(
      new URL(String(url), "https://portfolio.test").searchParams.get("page"),
    );
    return Response.json(batch(page));
  });
  await buffer.prefetch(0, 3);
  assert.deepEqual(requests, [
    "/api/projects?page=1&pageSize=3",
    "/api/projects?page=2&pageSize=3",
  ]);
  assert.equal((await buffer.load(2, 3)).items.length, 2);
  assert.equal((await buffer.load(7, 1)).items[0].repo, "project-7");
  await buffer.prefetch(7, 1);
  await buffer.prefetch(2, 3);
  assert.equal(requests.length, 2);
});

test("failed preloads leave current cards usable and retry on explicit navigation", async () => {
  let calls = 0;
  const buffer = createProjectBuffer(batch(0), async () => {
    calls++;
    return calls === 1
      ? new Response(null, { status: 503 })
      : Response.json(batch(1));
  });
  await buffer.prefetch(1, 1);
  assert.equal(buffer.read(0, 1)?.items[0].repo, "project-0");
  assert.equal(buffer.read(3, 1), null);
  assert.equal((await buffer.load(3, 1)).items[0].repo, "project-3");
  assert.equal(calls, 2);
});

test("cleanup aborts pending work, rejects stale responses and allows a fresh mount", async () => {
  let oldSignal: AbortSignal | null | undefined;
  let finish!: (response: Response) => void;
  let calls = 0;
  const buffer = createProjectBuffer(null, async (_url, options) => {
    calls++;
    if (calls > 1) return Response.json(batch(0));
    oldSignal = options?.signal;
    return new Promise<Response>((resolve) => {
      finish = resolve;
    });
  });
  const abandoned = buffer.load(0, 1);
  const rejection = assert.rejects(abandoned, { name: "AbortError" });
  buffer.cancel();
  assert.equal(oldSignal?.aborted, true);
  const fresh = buffer.load(0, 1);
  finish(Response.json(batch(0, 0)));
  await rejection;
  assert.equal((await fresh).total, 8);
  assert.equal(buffer.read(0, 1)?.total, 8);
});
