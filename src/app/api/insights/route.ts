import { getInsights } from "@/lib/insights-server";

// All browsers receive the same public corpus. Search terms stay on the device.
export async function GET() {
  const data = await getInsights();
  const ttl = data.activity && data.projects.length && data.recent ? 3600 : 60;
  return Response.json(data, {
    headers: {
      "Cache-Control": "public, max-age=" + ttl + ", s-maxage=" + ttl,
    },
  });
}
