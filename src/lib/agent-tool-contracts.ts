// Shared browser/server contracts. Keep implementation details and secrets out.
const query = {
  type: "string",
  minLength: 2,
  maxLength: 120,
  description:
    "Plain-text keywords, e.g. AWS serverless. No query language or URLs.",
};
const page = {
  type: "integer",
  minimum: 0,
  maximum: 2000,
  description:
    "Zero-based results page; use nextPage from the previous response.",
};
const limit = {
  type: "integer",
  minimum: 1,
  maximum: 6,
  description: "Maximum results per page; defaults to 3.",
};
export const resumeSections = [
  "all",
  "summary",
  "education",
  "experience",
  "projects",
  "achievements",
  "skills",
] as const;
export const agentToolContracts = [
  {
    name: "get_portfolio_guide",
    title: "Portfolio agent guide",
    description:
      "Start here when exploring the site. Returns tool-selection guidance, public resource links, source dates, data limitations and suggested workflows. Does not return private implementation instructions.",
    properties: {},
    required: [],
    example: {},
  },
  {
    name: "get_portfolio_resume",
    title: "Read resume section",
    description:
      "Read exact text extracted from the public resume PDF, either a named section or the complete document. Includes the PDF URL, SHA-256, source date and attribution. Prefer a section for focused questions; use search_portfolio for keyword evidence. No arbitrary file access.",
    properties: {
      section: {
        type: "string",
        enum: resumeSections,
        description: "Resume section to retrieve; defaults to all.",
      },
    },
    required: [],
    example: { section: "skills" },
  },
  {
    name: "search_portfolio",
    title: "Search public portfolio evidence",
    description:
      "Find keyword evidence across the bundled resume, site biography, dated LinkedIn experience/education and curated project summaries. Returns ranked excerpts with stable citation IDs, source URLs and source dates. This is local lexical search, not web search or an exhaustive GitHub search. No match is not proof of absence.",
    properties: { query, page, limit },
    required: ["query"],
    example: { query: "AWS serverless", limit: 3 },
  },
  {
    name: "find_portfolio_projects",
    title: "Find public GitHub projects",
    description:
      "Filter the site's cached public GitHub catalog by name/description keywords, exact repository name, or programming language. Returns matching metadata and nextPage, ranked by stars then activity. Does not fetch repository files, issues, private repositories or arbitrary URLs. Use list_portfolio_projects for unfiltered browsing.",
    properties: {
      query,
      repo: {
        type: "string",
        minLength: 1,
        maxLength: 100,
        description:
          "Exact repository name from this site's public catalog, without owner or URL.",
      },
      language: {
        type: "string",
        minLength: 1,
        maxLength: 40,
        description:
          "Exact programming language, case-insensitive, e.g. TypeScript.",
      },
      page,
      limit,
    },
    required: [],
    example: { language: "TypeScript", limit: 3 },
  },
] as const;
export type AgentToolName = (typeof agentToolContracts)[number]["name"];
export function contractFor(name: string) {
  return agentToolContracts.find((tool) => tool.name === name);
}
export function inputSchemaFor(contract: (typeof agentToolContracts)[number]) {
  return {
    type: "object",
    properties: contract.properties,
    required: [...contract.required],
    additionalProperties: false,
  };
}
export function validateToolInput(name: string, input: unknown): string | null {
  const contract = contractFor(name);
  if (!contract)
    return "Unknown tool. Use get_portfolio_guide to discover available tools.";
  if (!input || typeof input !== "object" || Array.isArray(input))
    return "Arguments must be a JSON object.";
  const args = input as Record<string, unknown>;
  const properties = contract.properties as Record<
    string,
    {
      type: string;
      minLength?: number;
      maxLength?: number;
      minimum?: number;
      maximum?: number;
      enum?: readonly string[];
    }
  >;
  if (Object.keys(args).some((key) => !Object.hasOwn(properties, key)))
    return "Unexpected argument. Use only fields in the tool's inputSchema.";
  if (contract.required.some((key) => !Object.hasOwn(args, key)))
    return "Missing required query.";
  for (const [key, value] of Object.entries(args)) {
    const rule = properties[key];
    if (rule.type === "integer") {
      if (
        typeof value !== "number" ||
        !Number.isInteger(value) ||
        value < rule.minimum! ||
        value > rule.maximum!
      )
        return `Invalid ${key}; use an integer from ${rule.minimum} to ${rule.maximum}.`;
    } else if (
      typeof value !== "string" ||
      value.trim().length < (rule.minLength ?? 0) ||
      value.length > (rule.maxLength ?? 120) ||
      /[\u0000-\u001f\u007f]/.test(value) ||
      (rule.enum && !rule.enum.includes(value))
    )
      return `Invalid ${key}; consult its inputSchema.`;
  }
  return null;
}
export const toolResultSchema = {
  type: "object",
  required: ["schemaVersion", "status"],
  properties: {
    schemaVersion: { const: 2 },
    status: { enum: ["ok", "empty", "error"] },
    data: { type: "object" },
    error: { type: "string" },
    code: { type: "string" },
    retryable: { type: "boolean" },
  },
  additionalProperties: false,
};
export function toolError(code: string, error: string, retryable = false) {
  return { schemaVersion: 2, status: "error", code, error, retryable };
}
