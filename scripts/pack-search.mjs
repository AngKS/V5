// Optional reproducible build of the checked-in search asset. No remote model
// registry, tokenizer runtime or third-party requests in a visitor's browser.
import { createHash } from "node:crypto";
import { readFile, writeFile } from "node:fs/promises";

const revision = "389b9f64be5aa4ae7a6bc6fe95ef20ce485ae5da";
const base =
  "https://huggingface.co/minishlab/potion-base-2M/resolve/" + revision;
async function asset(name, hash) {
  const bytes = process.argv[2]
    ? await readFile(process.argv[2] + "/" + name)
    : Buffer.from(await (await fetch(base + "/" + name)).arrayBuffer());
  if (createHash("sha256").update(bytes).digest("hex") !== hash)
    throw Error("Unexpected model asset " + name);
  return bytes;
}
const weights = await asset(
  "model.safetensors",
  "f95ffde02ad06f63ae38eb9d400038cd5ccaf8411ec3cb650c6025113f96cbb8",
);
const { model } = JSON.parse(
  await asset(
    "tokenizer.json",
    "e67e803f624fb4d67dea1c730d06e1067e1b14d830e2c2202569e3ef0f70bb50",
  ),
);
const tokens = Object.keys(model.vocab).sort(
  (a, b) => model.vocab[a] - model.vocab[b],
);
const offset = Number(weights.readBigUInt64LE()) + 8;
const rows = Buffer.alloc(tokens.length * 68);
for (let i = 0; i < tokens.length; i++) {
  const values = Array.from({ length: 64 }, (_, j) =>
    weights.readFloatLE(offset + 4 * (i * 64 + j)),
  );
  const scale = Math.max(...values.map(Math.abs)) / 127 || 1;
  rows.writeFloatLE(scale, i * 68);
  values.forEach((value, j) =>
    rows.writeInt8(Math.round(value / scale), i * 68 + 4 + j),
  );
}
await writeFile(
  "public/potion-2m-q8.bin",
  Buffer.concat([rows, Buffer.from(JSON.stringify(tokens))]),
);
