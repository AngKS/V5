if (process.env.VERCEL_ENV === "preview") {
  if (!process.env.FIRECRAWL_API_URL?.trim() || !process.env.FIRECRAWL_API_KEY?.trim())
    throw Error("Missing Firecrawl preview configuration");
  const url = new URL(process.env.FIRECRAWL_API_URL.trim());
  if (url.protocol !== "https:") throw Error("Firecrawl requires an HTTPS origin");
  console.info("Firecrawl preview configuration present");
}
