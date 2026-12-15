import {firecrawlBase} from "../src/lib/repository-context"
if (process.env.VERCEL_ENV === "preview") {
  if (!process.env.FIRECRAWL_API_URL?.trim() || !process.env.FIRECRAWL_API_KEY?.trim())
    throw Error("Missing Firecrawl preview configuration");
  firecrawlBase(process.env.FIRECRAWL_API_URL);
  console.info("Firecrawl preview configuration present");
}
