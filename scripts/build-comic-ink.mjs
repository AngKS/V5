import sharp from "sharp";
import { mkdir, stat } from "node:fs/promises";

// Delivery sprite made from the site's existing artwork. No new illustrations.
// Six frames share one request; the CSS page cut advances every 420 ms.
const sources = ["observe", "experiment", "collaborate", "focus", "create"];
const files = [
  "public/media/comic-transition.webp",
  ...sources.map((name) => `public/comics/${name}.webp`),
];
const width = 640,
  height = 200;
const frames = await Promise.all(
  files.map(async (input, index) => ({
    input: await sharp(input)
      .resize(width, height, {
        fit: "cover",
        position: sharp.strategy.attention,
      })
      .grayscale()
      .webp({ quality: 76 })
      .toBuffer(),
    left: width * index,
    top: 0,
  })),
);
await mkdir("public/media", { recursive: true });
const output = "public/media/comic-ink.webp";
await sharp({
  create: {
    width: width * files.length,
    height,
    channels: 3,
    background: "#e8e4d5",
  },
})
  .composite(frames)
  .webp({ quality: 76, effort: 6 })
  .toFile(output);
console.log(
  `${output}: ${(await stat(output)).size} bytes, ${files.length} frames`,
);
