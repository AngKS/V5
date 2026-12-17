import { contractFor } from "@/lib/agent-tool-contracts";
import { portfolioTools } from "@/lib/webmcp";
import { agentResources } from "@/content/agent-info";
import { site } from "@/content/site";
import { getWriting } from "@/lib/content";
import {
  markdownUrl,
  notesUrl,
  resourceOrigin,
} from "@/lib/knowledge-resources";

export async function GET(request: Request) {
  const resource = new URL(request.url).searchParams.get("resource");
  let data: unknown;
  if (!resource) {
    data = {
      schemaVersion: 2,
      tools: portfolioTools().map((tool) => ({
        name: tool.name,
        title: tool.title,
        description: tool.description,
        inputSchema: tool.inputSchema,
        outputSchema: tool.outputSchema,
        annotations: tool.annotations,
        example: contractFor(tool.name)?.example ?? {},
        endpoint: contractFor(tool.name)
          ? `${resourceOrigin}/api/agent-tools?tool=${tool.name}`
          : undefined,
      })),
      owner: "Kah Shin Ang",
      website: site.url,
      scope:
        "The API returns public portfolio information. It excludes private data, terminal history and internal AI instructions.",
      resources: Object.keys(agentResources)
        .concat("writing")
        .map((name) => ({
          name,
          url: `${resourceOrigin}/api/agent?resource=${name}`,
        }))
        .concat([
          { name: "knowledge", url: markdownUrl },
          { name: "fieldNotes", url: notesUrl },
        ]),
      projects: {
        url: `${site.url}/api/projects?page=0&pageSize=3`,
        pagination: "Start at page 0. Set pageSize to 1 or 3.",
        sort: "The API sorts by star count and then by the latest commit on the default branch. Each result indicates when the API used the push date instead.",
      },
    };
  } else if (resource === "writing") {
    const writing = await getWriting();
    data = {
      ...writing,
      status: !writing.url
        ? "not_configured"
        : writing.articles.length
          ? "available"
          : "empty_or_unavailable",
      source: `${site.url}/#writing`,
    };
  } else if (Object.hasOwn(agentResources, resource)) {
    data = agentResources[resource as keyof typeof agentResources];
  } else {
    return Response.json(
      {
        error: "Unknown resource",
        available: Object.keys(agentResources).concat("writing"),
      },
      { status: 400 },
    );
  }
  return Response.json(data, {
    headers: {
      "Cache-Control": "public, max-age=300, s-maxage=3600",
      "X-Content-Type-Options": "nosniff",
    },
  });
}
