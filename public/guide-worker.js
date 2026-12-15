// Classic worker for Cactus 4.0's Emscripten build. The main thread receives
// only validated call names, confidence and timings.
importScripts("/needle/cactus.js");
let engine;
// Decoded sizes for the SHA-256 pinned files in scripts/needle.mjs.
// Content-Length may be missing or refer to a compressed transfer.
const runtimeSize = 1_241_703;
const modelSize = 35_335_380;
const total = runtimeSize + modelSize;

async function download(file, size, offset) {
  const url = "/needle/" + file;
  // Large model files can exceed the browser HTTP cache entry limit.
  // Only the public model is cached, never queries or visitor signals.
  let cache;
  let cached;
  if (file === "needle3.cact") {
    try {
      cache = await caches.open("needle3-c9d915eca282");
      cached = await cache.match(url);
    } catch {
      // Storage may be disabled.
    }
  }
  const response = cached ?? (await fetch(url, { cache: "force-cache" }));
  if (!response.ok || !response.body) throw Error("Download unavailable");
  const reader = response.body.getReader();
  const bytes = new Uint8Array(size);
  let loaded = 0;
  let last = 0;
  while (true) {
    const { done, value } = await reader.read();
    if (done) break;
    bytes.set(value, loaded);
    loaded += value.length;
    const now = performance.now();
    if (now - last >= 100 || loaded === size) {
      self.postMessage({ loaded: offset + loaded, total });
      last = now;
    }
  }
  if (loaded !== size) throw Error("Incomplete download");
  if (cache && !cached) {
    await cache.put(url, new Response(bytes)).catch(() => {});
  }
  return bytes;
}

async function load() {
  self.postMessage({ loaded: 0, total });
  const wasm = await download("cactus.wasm", runtimeSize, 0);
  const weights = await download("needle3.cact", modelSize, runtimeSize);
  self.postMessage({ phase: "initializing" });
  const m = await createCactus({ wasmBinary: wasm.buffer });
  const addr = m._malloc(weights.length);
  if (!addr) throw Error("Insufficient memory");
  m.HEAPU8.set(weights, addr);
  if (m._cactus_load(addr, BigInt(weights.length)) !== 0)
    throw Error("Model load failed");
  return m;
}
self.onmessage = async ({ data: { query, tools, preload } }) => {
  try {
    const m = await (engine ??= load());
    if (preload) {
      self.postMessage({ phase: "ready" });
      return;
    }
    self.postMessage({ phase: "running" });
    m._cactus_reset();
    if (
      m.ccall(
        "cactus_init",
        "number",
        ["string", "string", "number"],
        ["", JSON.stringify(tools), 0],
      ) < 0
    )
      throw Error("Init failed");
    const out = m._malloc(8192);
    if (!out) throw Error("Insufficient memory");
    try {
      const start = performance.now();
      const n = m.ccall(
        "cactus_complete",
        "number",
        ["string", "number", "number", "number", "number", "number"],
        [query, 0, 0, 80, out, 8192],
      );
      if (n < 0) throw Error("Inference failed");
      const result = JSON.parse(m.UTF8ToString(out));
      const calls = result.function_calls;
      self.postMessage({
        name:
          result.success &&
          calls?.length === 1 &&
          !result.suppressed_calls?.length &&
          !result.validation?.negation &&
          !result.validation?.ungrounded?.length
            ? calls[0].name
            : null,
        confidence: result.confidence,
        ms: Math.round(performance.now() - start),
      });
    } finally {
      m._free(out);
    }
  } catch {
    self.postMessage({ failed: true });
  }
};
