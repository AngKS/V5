// Preview integration check. No production calls, browser secrets or visitor input.
// Runs the browser worker against the pinned local assets, then exercises the
// server-side generator directly. HTTP origin and firewall policy are separate.
const { readFile } = require("node:fs/promises");
const { Worker, isMainThread, parentPort } = require("node:worker_threads");

if (!isMainThread) {
  globalThis.self = { postMessage: (data) => parentPort.postMessage(data) };
  globalThis.importScripts = () => {
    globalThis.createCactus = require("../public/needle/cactus.js");
  };
  globalThis.fetch = async (url) => {
    if (!["/needle/cactus.wasm", "/needle/needle3.cact"].includes(url))
      throw Error("Unexpected asset");
    return new Response(await readFile("public" + url));
  };
  require("../public/guide-worker.js");
  parentPort.on("message", (data) => self.onmessage({ data }));
} else {
  async function check() {
    const { tools } = require("../src/lib/guide.ts");
    const { routeQuestion } = require("../src/lib/needle-routing.ts");
    const { playgroundResponse } = require("../src/lib/playground-model.ts");
    const { anthropic } = require("@ai-sdk/anthropic");
    const { original } = require("../src/lib/view-plan.ts");
    const worker = new Worker(__filename, { env: {} });
    function infer(query) {
      return new Promise((resolve, reject) => {
        const listen = (data) => {
          if (data.failed) return reject(Error("Needle failed"));
          if (!("confidence" in data)) return;
          worker.off("message", listen);
          resolve(data);
        };
        worker.on("error", reject);
        worker.on("message", listen);
        worker.postMessage({ query, tools });
      });
    }
    try {
      const events = [];
      let requests = 0;
      const ask = (q) =>
        routeQuestion(
          q,
          original,
          AbortSignal.timeout(35000),
          infer,
          (event) => events.push(event),
          async (url, init) => {
            if (
              ++requests !== 1 ||
              url !== "/api/terminal" ||
              JSON.parse(init.body).question !== "How was Sundown built?"
            )
              throw Error("Unexpected handoff");
            if (!process.env.ANTHROPIC_API_KEY)
              throw Error("Preview credentials unavailable");
            return playgroundResponse(
              new Request("https://preview.invalid" + url, init),
              q,
              anthropic("claude-haiku-5-5"),
            );
          },
        );
      await ask("show me your resume");
      const answer = await ask("How was Sundown built?");
      console.log("Playground events", events.join(","));
      if (
        events.join(",") !== "needle_decision,llm_handoff,llm_success" ||
        requests !== 1 ||
        !answer.answer.trim() ||
        !answer.view.order?.length
      )
        throw Error("Incomplete A2UI response");
    } finally {
      await worker.terminate();
    }
  }
  if (
    process.env.VERCEL_ENV === "preview" &&
    process.env.VERCEL_GIT_COMMIT_REF === "exp/needle-portfolio"
  )
    check().catch(() => {
      console.error("Preview routing check failed");
      process.exitCode = 1;
    });
}
