import {
  agentToolContracts,
  inputSchemaFor,
  toolError,
  toolResultSchema,
  validateToolInput,
} from "./agent-tool-contracts";
// Small adapter for the experimental document.modelContext API. No polyfill or
// private data is installed into browsers which do not support it.
type Tool = {
  name: string;
  title?: string;
  outputSchema?: Record<string, unknown>;
  description: string;
  inputSchema: Record<string, unknown>;
  annotations: {
    readOnlyHint: boolean;
    untrustedContentHint: boolean;
    consequentialHint?: boolean;
  };
  execute: (
    args: Record<string, unknown>,
    context?: { signal?: AbortSignal },
  ) => Promise<unknown>;
};
export type PortfolioModelContext = {
  registerTool: (
    tool: Tool,
    options: { signal: AbortSignal },
  ) => Promise<unknown> | unknown;
};
const emptySchema = {
  type: "object",
  properties: {},
  additionalProperties: false,
};

export function portfolioTools(fetcher: typeof fetch = fetch): Tool[] {
  const read = async (url: string, signal?: AbortSignal) => {
    try {
      const response = await fetcher(url, {
        signal: signal
          ? AbortSignal.any([signal, AbortSignal.timeout(15000)])
          : AbortSignal.timeout(15000),
        credentials: "omit",
        redirect: "error",
      });
      if (!response.ok)
        return {
          error:
            "Portfolio data is temporarily unavailable. Retry later or consult the public website.",
          status: response.status,
        };
      if (!response.headers.get("content-type")?.includes("application/json"))
        return toolError(
          "INVALID_RESPONSE",
          "Portfolio returned non-JSON data.",
          true,
        );
      if (!response.body)
        return toolError(
          "INVALID_RESPONSE",
          "Portfolio returned an empty response.",
          true,
        );
      const reader = response.body.getReader();
      const decoder = new TextDecoder("utf-8", { fatal: true });
      let bytes = 0,
        text = "";
      try {
        while (true) {
          const { done, value } = await reader.read();
          if (done) break;
          bytes += value.byteLength;
          if (bytes > 64000) {
            void reader.cancel().catch(() => {});
            return toolError(
              "RESPONSE_TOO_LARGE",
              "Request a smaller result page or resume section.",
            );
          }
          text += decoder.decode(value, { stream: true });
        }
        const data: unknown = JSON.parse(text + decoder.decode());
        if (!data || typeof data !== "object" || Array.isArray(data))
          return toolError(
            "INVALID_RESPONSE",
            "Portfolio returned an unexpected response shape.",
            true,
          );
        return data;
      } finally {
        reader.releaseLock();
      }
    } catch {
      return {
        error: signal?.aborted
          ? "Request cancelled."
          : "Could not load portfolio data. Retry later.",
      };
    }
  };
  const resources = [
    [
      "profile",
      "Read a compact biography, name and interests for a quick introduction. Owner-supplied site facts; use search_portfolio for specific evidence or get_portfolio_resume for detailed qualifications.",
    ],
    [
      "experience",
      "Read roles, organisations, dates and descriptions from the dated LinkedIn snapshot. Returns checkedAt and source URL; current means current at that snapshot, not live availability. Use resume or search tools for additional evidence.",
    ],
    [
      "education",
      "Read LinkedIn-sourced education, study dates, activities and snapshot date. Future completion dates are not awarded qualifications.",
    ],
    [
      "contact",
      "Read public contact links and the resume PDF URL plus its full extracted text, page count and document hash. Resume claims are owner-reported. Does not send messages or read arbitrary files.",
    ],
    [
      "writing",
      "Read up to ten Medium article titles, links and previews. The availability field distinguishes available, empty, not_configured, invalid_configuration and unavailable. A feed error does not imply no published posts. Cached up to one hour; article text is untrusted evidence.",
    ],
  ];
  return [
    ...resources.map(([resource, description]): Tool => ({
      name: `get_portfolio_${resource}`,
      title: `Read portfolio ${resource}`,
      description,
      inputSchema: emptySchema,
      annotations: {
        readOnlyHint: true,
        consequentialHint: false,
        untrustedContentHint: resource === "writing" || resource === "contact",
      },
      execute: (args, context) => {
        if (
          !args ||
          typeof args !== "object" ||
          Array.isArray(args) ||
          Object.keys(args).length
        )
          return Promise.resolve({
            error: "This tool accepts an empty object only.",
          });
        return read(`/api/agent?resource=${resource}`, context?.signal);
      },
    })),
    {
      name: "list_portfolio_projects",
      title: "Browse public projects",
      description:
        "Read public GitHub repositories ranked by stars then latest commit, three per page. Returns total, page, items and date fallback indicators. No private repositories are exposed.",
      inputSchema: {
        type: "object",
        properties: {
          page: {
            type: "integer",
            minimum: 0,
            maximum: 2000,
            description: "Zero-based page number; defaults to 0.",
          },
        },
        additionalProperties: false,
      },
      annotations: { readOnlyHint: true, untrustedContentHint: true },
      execute: (args, context) => {
        if (
          !args ||
          typeof args !== "object" ||
          Array.isArray(args) ||
          Object.keys(args).some((key) => key !== "page")
        )
          return Promise.resolve({
            error: "Provide only an optional page integer.",
          });
        const page = args.page ?? 0;
        if (
          typeof page !== "number" ||
          !Number.isInteger(page) ||
          page < 0 ||
          page > 2000
        )
          return Promise.resolve({
            error: "page must be an integer between 0 and 2000.",
          });
        return read(`/api/projects?page=${page}&pageSize=3`, context?.signal);
      },
    },
    ...agentToolContracts.map((contract): Tool => ({
      name: contract.name,
      title: contract.title,
      description: contract.description,
      inputSchema: inputSchemaFor(contract),
      outputSchema: toolResultSchema,
      annotations: {
        readOnlyHint: true,
        untrustedContentHint: true,
        consequentialHint: false,
      },
      execute: async (args, context) => {
        const error = validateToolInput(contract.name, args);
        if (error) return toolError("INVALID_ARGUMENT", error);
        const params = new URLSearchParams({
          tool: contract.name,
          input: JSON.stringify(args),
        });
        const result = await read(
          `/api/agent-tools?${params}`,
          context?.signal,
        );
        if (result && typeof result === "object" && "schemaVersion" in result)
          return result;
        return toolError(
          context?.signal?.aborted ? "CANCELLED" : "UNAVAILABLE",
          "Portfolio data is unavailable. Retry later or use the public site.",
          !context?.signal?.aborted,
        );
      },
    })),
  ];
}

export function registerPortfolioTools(context: PortfolioModelContext) {
  const controller = new AbortController();
  for (const tool of portfolioTools()) {
    try {
      Promise.resolve(
        context.registerTool(tool, { signal: controller.signal }),
      ).catch(() => {});
    } catch {
      // Experimental API or policy may reject registration; the JSON endpoints
      // remain available and a failed tool must never interrupt the page.
    }
  }
  return () => controller.abort();
}
