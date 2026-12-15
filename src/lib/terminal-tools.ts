import { jsonSchema, tool } from "ai";
import { portfolioTools } from "./webmcp";
import { GET as readAgentResource } from "../app/api/agent/route";
import { GET as readProjects } from "../app/api/projects/route";
import { GET as readAgentTool } from "../app/api/agent-tools/route";
import { contractFor } from "./agent-tool-contracts";
import { site } from "../content/site";

// WebMCP is a browser API. On the server, run the exact same tool definitions
// against their public handlers, without self-fetches or visitor-controlled hosts.
export const portfolioToolFetch: typeof fetch = async (input, init) => {
  if (init?.method && init.method.toUpperCase() !== "GET")
    throw new Error("Portfolio tools are read-only");
  if (typeof input !== "string") throw new Error("Unsupported portfolio path");
  const agent =
    /^\/api\/agent\?resource=(profile|experience|education|contact|writing)$/.test(
      input,
    );
  const projects = /^\/api\/projects\?page=\d{1,4}&pageSize=3$/.test(input);
  const parsed = new URL(input, site.url);
  const agentTool =
    input.startsWith("/api/agent-tools?") &&
    parsed.pathname === "/api/agent-tools" &&
    Boolean(contractFor(parsed.searchParams.get("tool") ?? ""));
  if (!agent && !projects && !agentTool)
    throw new Error("Unsupported portfolio path");
  init?.signal?.throwIfAborted();
  const request = new Request(new URL(input, site.url), {
    signal: init?.signal,
  });
  // Stop waiting immediately on cancellation, even if a cached data loader's
  // independently bounded upstream request is still finishing.
  const signal = init?.signal;
  let onAbort: (() => void) | undefined;
  try {
    return await new Promise<Response>((resolve, reject) => {
      onAbort = () => reject(signal?.reason ?? new Error("Lookup cancelled"));
      signal?.addEventListener("abort", onAbort, { once: true });
      if (signal?.aborted) {
        onAbort();
        return;
      }
      (agent
        ? readAgentResource(request)
        : agentTool
          ? readAgentTool(request)
          : readProjects(request)
      ).then(resolve, reject);
    });
  } finally {
    if (onAbort) signal?.removeEventListener("abort", onAbort);
  }
};

export function terminalTools() {
  let calls = 0;
  return Object.fromEntries(
    portfolioTools(portfolioToolFetch).map((definition) => [
      definition.name,
      tool({
        description: definition.description,
        inputSchema: jsonSchema<Record<string, unknown>>(
          definition.inputSchema,
        ),
        execute: async (args, { abortSignal }) => {
          abortSignal?.throwIfAborted();
          if (++calls > 6)
            return {
              error:
                "Portfolio lookup limit reached. Answer from available facts.",
            };
          const result = await definition.execute(args, {
            signal: abortSignal,
          });
          if (JSON.stringify(result).length > 16000)
            return {
              error: "Portfolio result is too large. Use the public website.",
            };
          return result;
        },
      }),
    ]),
  );
}
