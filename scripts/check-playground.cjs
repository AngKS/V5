// Temporary CI configuration check for the experimental branch only.
if (
  process.env.VERCEL_ENV === "preview" &&
  process.env.VERCEL_GIT_COMMIT_REF === "exp/needle-portfolio" &&
  !process.env.ANTHROPIC_API_KEY?.trim()
) {
  throw Error("Anthropic credentials unavailable to this preview build");
}
