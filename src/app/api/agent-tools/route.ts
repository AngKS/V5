import {
  contractFor,
  toolError,
  validateToolInput,
} from "@/lib/agent-tool-contracts";
import { executeAgentTool } from "@/lib/agent-tool-data";
export async function GET(request: Request) {
  const reply = (body: unknown, status = 200, cachePublicResource = false) =>
    Response.json(body, {
      status,
      headers: {
        "Cache-Control": cachePublicResource
          ? "public, max-age=60, s-maxage=300"
          : "no-store",
        "X-Content-Type-Options": "nosniff",
      },
    });
  const url = new URL(request.url);
  if (
    url.search.length > 2048 ||
    [...url.searchParams.keys()].some(
      (key) => !["tool", "input"].includes(key),
    ) ||
    url.searchParams.getAll("tool").length !== 1 ||
    url.searchParams.getAll("input").length > 1
  )
    return reply(
      toolError(
        "INVALID_ARGUMENT",
        "Supply one tool and one optional JSON input.",
      ),
      400,
    );
  const name = url.searchParams.get("tool") ?? "";
  const contract = contractFor(name);
  if (!contract)
    return reply(
      toolError(
        "UNKNOWN_TOOL",
        "Use the public resource index to discover available tools.",
      ),
      400,
    );
  let input: unknown;
  try {
    input = JSON.parse(url.searchParams.get("input") ?? "{}");
  } catch {
    return reply(
      toolError("INVALID_ARGUMENT", "input must be a JSON object."),
      400,
    );
  }
  const error = validateToolInput(name, input);
  if (error) return reply(toolError("INVALID_ARGUMENT", error), 400);
  try {
    request.signal.throwIfAborted();
    return reply(
      await executeAgentTool(contract.name, input as Record<string, unknown>),
      200,
      name === "get_portfolio_resume" || name === "get_portfolio_guide",
    );
  } catch {
    return reply(
      toolError(
        request.signal.aborted ? "CANCELLED" : "UNAVAILABLE",
        "Portfolio data is temporarily unavailable.",
        !request.signal.aborted,
      ),
      503,
    );
  }
}
