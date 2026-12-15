if (process.env.VERCEL_ENV === "preview" && !process.env.FIRECRAWL_API_URL?.trim()) {
  throw Error("FIRECRAWL_API_URL is required for this integration test");
}
