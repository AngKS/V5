import { fetchProjectHomepages } from "@/lib/projects";

// Featured work and guide entries don't depend on archive pagination or
// commit lookups. Share the same cached GitHub catalog across both routes.
export async function GET() {
  try {
    return Response.json(await fetchProjectHomepages(), {
      headers: {
        "Cache-Control": "public, s-maxage=3600, stale-while-revalidate=86400",
      },
    });
  } catch {
    return Response.json({}, { status: 503 });
  }
}
