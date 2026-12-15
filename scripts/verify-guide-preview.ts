import { firecrawlBase } from "../src/lib/repository-context";
import { sources, urlFor } from "../src/lib/view-plan";
async function check() {
  if (process.env.VERCEL_ENV !== "preview") return;
  const key = process.env.FIRECRAWL_API_KEY?.trim();
  const url = process.env.FIRECRAWL_API_URL;
  if (!key || !url) throw Error("Missing preview configuration");
  const res = await fetch(new URL("/v2/scrape",firecrawlBase(url)), {
    method:"POST",redirect:"error",
    headers:{"Content-Type":"application/json",Authorization:"Bearer "+key},
    body:JSON.stringify({url:urlFor(sources[1]),formats:["markdown"],onlyMainContent:true}),
    signal:AbortSignal.timeout(30000),
  });
  if (!res.ok) throw Error("Scrape HTTP "+res.status);
  const result=await res.json();
  if(!result.success || !result.data?.markdown?.includes("SwiftUI"))throw Error("Expected Layer README");
}
void check().catch((error)=>{console.error(error.message);process.exitCode=1});
