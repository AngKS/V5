import { readFile } from "node:fs/promises";
import { join } from "node:path";
import { fetchSearchProjects } from "./projects";
import {
  type Insights,
  publicFacts,
  parseCalendar,
  recentWork,
} from "./insight-data";
import { type Encoder, loadEncoder } from "./embeddings";

async function calendar() {
  // Public profile only. Never forward GitHub authorization or visitor input.
  const res = await fetch("https://github.com/users/AngKS/contributions", {
    next: { revalidate: 3600 },
    signal: AbortSignal.timeout(4000),
  });
  return res.ok ? parseCalendar(await res.text()) : null;
}

export async function getInsights(): Promise<Insights> {
  const [activity, projects, recent] = await Promise.all([
    calendar().catch(() => null),
    fetchSearchProjects().catch(() => []),
    fetch("https://api.github.com/users/AngKS/events/public?per_page=100", {
      next: { revalidate: 3600 },
      signal: AbortSignal.timeout(4000),
    })
      .then(async (response) =>
        response.ok ? recentWork(await response.json()) : null,
      )
      .catch(() => null),
  ]);
  return { activity, projects, recent, facts: publicFacts(projects) };
}
let encoder: Promise<Encoder | undefined> | undefined;
export function serverEncoder() {
  return (encoder ??= readFile(join(process.cwd(), "public/potion-2m-q8.bin"))
    .then((bytes) =>
      loadEncoder(
        bytes.buffer.slice(
          bytes.byteOffset,
          bytes.byteOffset + bytes.byteLength,
        ) as ArrayBuffer,
      ),
    )
    .catch(() => undefined));
}
