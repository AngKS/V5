if (process.env.VERCEL_ENV === "preview" && !process.env.FIRECRAWL_API_KEY?.trim()) {
  throw Error("FIRECRAWL_API_KEY is required for this integration test");
}
