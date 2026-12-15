import { createUIMessageStream, createUIMessageStreamResponse } from "ai";
import { unstable_cache } from "next/cache";
import { readRepository } from "@/lib/repository-context";
import { sources, type RepoMessage } from "@/lib/view-plan";

// Fixed public catalog. No visitor data, arbitrary URLs or model output are accepted.
const load = unstable_cache(
  async (index: number) => readRepository(sources[index]),
  [
    "guide-repos-v3",
    process.env.FIRECRAWL_API_KEY && process.env.FIRECRAWL_API_URL
      ? "crawler"
      : "github",
  ],
  { revalidate: 3600 },
);
export async function POST() {
  const stream = createUIMessageStream<RepoMessage>({
    execute: async ({ writer }) => {
      writer.write({ type: "start" });
      await Promise.all(
        sources.map(async (item, i) => {
          const data = await load(i);
          writer.write({ type: "data-repository", id: item.repo, data });
        }),
      );
      writer.write({ type: "finish" });
    },
  });
  return createUIMessageStreamResponse({ stream });
}
