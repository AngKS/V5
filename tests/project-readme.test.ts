import assert from "node:assert/strict";
import test from "node:test";
import { GET } from "../src/app/api/projects/readme/route";
import { fetchProjectHomepages } from "../src/lib/projects";
import { projectReadme } from "../src/lib/project-readme";

const request = (name: string) =>
  GET(
    new Request(
      "https://example.com/api/projects/readme?repo=" +
        encodeURIComponent(name),
    ),
  );
test("README route allows only known public repositories and resolves unusual casing without credentials", async (t) => {
  const calls: string[] = [];
  t.mock.method(globalThis, "fetch", async (url: string, init: RequestInit) => {
    calls.push(url);
    if (url.includes("/users/AngKS/repos?"))
      return Response.json([
        { name: "RaspFilmCamera", size: 1 },
        { name: "hidden", size: 1, private: true },
      ]);
    assert.equal(init.redirect, "error");
    assert.equal(init.headers, undefined);
    if (url === "https://api.github.com/repos/AngKS/RaspFilmCamera/readme")
      return Response.json({
        encoding: "base64",
        content: Buffer.from("# Camera").toString("base64"),
        name: "readMe.md",
      });
    return new Response(null, { status: 404 });
  });
  for (const bad of [
    ".",
    "..",
    "../private",
    "demo?url=x",
    "a/b",
    "https://example.com",
    "",
  ])
    assert.equal((await request(bad)).status, 400);
  assert.equal(calls.length, 0);
  for (const name of ["hidden", "unknown"])
    assert.equal((await request(name)).status, 404);
  assert.ok(calls.every((c) => c.includes("/users/AngKS/repos?")));
  const result = await request("RaspFilmCamera");
  assert.equal(result.status, 200);
  assert.match(result.headers.get("content-type") ?? "", /^text\/plain/);
  assert.equal(result.headers.get("x-content-type-options"), "nosniff");
  assert.equal(await result.text(), "# Camera");
});

test("a standard or mixed-case README uses the raw CDN and invalid content gives no preview", async (t) => {
  let body = "# Intro";
  const fetcher = t.mock.method(globalThis, "fetch", async (url: string) =>
    url.endsWith("ReadME.md")
      ? new Response(body)
      : new Response(null, { status: 404 }),
  );
  assert.equal(await projectReadme("DSAA_CA1"), "# Intro");
  assert.equal(fetcher.mock.callCount(), 2);
  for (body of ["  ", "<!doctype html><html>Error</html>", "binary\0data"])
    assert.equal(await projectReadme("DSAA_CA1"), null);
});

test("published Pages works without a Website field and a repository URL is never a demo", async (t) => {
  t.mock.method(globalThis, "fetch", async () =>
    Response.json([
      { name: "DSAA_CA1", has_pages: true, size: 1 },
      { name: "AngKS.github.io", has_pages: true, size: 1 },
      { name: "Demo", has_pages: true, size: 1, homepage: "example.com" },
      { name: "README", size: 1, homepage: "https://github.com/AngKS/README" },
      { name: "None", size: 1, homepage: "javascript:alert(1)" },
    ]),
  );
  assert.deepEqual(
    { ...(await fetchProjectHomepages()) },
    {
      DSAA_CA1: "https://angks.github.io/DSAA_CA1/",
      "AngKS.github.io": "https://angks.github.io/",
      Demo: "https://example.com/",
    },
  );
});
