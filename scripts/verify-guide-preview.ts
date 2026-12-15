import { readRepository } from "../src/lib/repository-context";
import { sources } from "../src/lib/view-plan";

async function check() {
  if (process.env.VERCEL_ENV !== "preview") return;
  if (!process.env.FIRECRAWL_API_URL || !process.env.FIRECRAWL_API_KEY)
    throw Error("Missing Firecrawl preview configuration");
  const data = await readRepository(sources[1]);
  if (data.source !== "Firecrawl" || !data.summary)
    throw Error("Firecrawl returned no usable Layer README");
  console.info("Guide preview integration passed");
}
void check().catch((error) => {
  console.error(error.message);
  process.exitCode = 1;
});
