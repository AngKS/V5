import { createHash } from "node:crypto";
import { mkdir, readFile, writeFile } from "node:fs/promises";
const runtime =
  "cactus/resolve/1a028f5a3972b67dd8d8752f882113d475e7ec4c/releases/4.0.0/wasm/";
const model = "needle3/resolve/c95d25b4efa1e9601e785d92438e4ade0dbddbf8/";
const sha = (bytes) => createHash("sha256").update(bytes).digest("hex");
await mkdir("public/needle", { recursive: true });
await Promise.all(
  [
    [
      runtime,
      "cactus.js",
      "bb61bcf0c48712bfb9cd0ade8f0748889dfde9944ac308220f42afbc605f82bc",
    ],
    [
      runtime,
      "cactus.wasm",
      "4198b30795ded7739fe6c9e80bf26d5a844767c081574d40c8dc0487cde8b4b6",
    ],
    [
      model,
      "needle3.cact",
      "c9d915eca282ed42d1a09b143b592adb4cc6744ffe2d294adf5cfc5548170c38",
    ],
  ].map(async ([prefix, file, digest]) => {
    const path = "public/needle/" + file;
    const existing = await readFile(path).catch(() => null);
    if (existing && sha(existing) === digest) return;
    const response = await fetch(
      "https://huggingface.co/Cactus-Compute/" + prefix + file,
      { signal: AbortSignal.timeout(90000) },
    );
    if (!response.ok) throw Error(file + " returned " + response.status);
    const bytes = Buffer.from(await response.arrayBuffer());
    if (sha(bytes) !== digest) throw Error("Checksum mismatch for " + file);
    await writeFile(path, bytes);
  }),
);
