// Classic worker for Cactus 4.0's Emscripten build. The main thread only
// receives one of four route names, never executable model output.
importScripts("/needle/cactus.js");
let engine;
async function load() {
  const wasm = await fetch("/needle/cactus.wasm");
  if (!wasm.ok) throw Error("Runtime unavailable");
  const m = await createCactus({ wasmBinary: await wasm.arrayBuffer() });
  const response = await fetch("/needle/needle3.cact", {
    cache: "force-cache",
  });
  if (!response.ok) throw Error("Needle unavailable");
  const weights = new Uint8Array(await response.arrayBuffer());
  const addr = m._malloc(weights.length);
  if (!addr) throw Error("Insufficient memory");
  m.HEAPU8.set(weights, addr);
  if (m._cactus_load(addr, BigInt(weights.length)) !== 0)
    throw Error("Model load failed");
  return m;
}
self.onmessage = async ({ data: { query, tools } }) => {
  try {
    const m = await (engine ??= load());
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
        name: result.success && calls?.length === 1 ? calls[0].name : null,
        ms: Math.round(performance.now() - start),
      });
    } finally {
      m._free(out);
    }
  } catch {
    self.postMessage({ failed: true });
  }
};
