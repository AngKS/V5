// Shared browser/server contracts. Keep implementation details and secrets out.
const query = {
  type: "string",
  minLength: 2,
  maxLength: 120,
  description:
    "Enter plain text keywords such as AWS serverless. Omit search operators and URLs.",
};
const page = {
  type: "integer",
  minimum: 0,
  maximum: 2000,
  description: "Pages start at 0. Use nextPage from the previous response.",
};
const limit = {
  type: "integer",
  minimum: 1,
  maximum: 6,
  description: "The default limit is 3 results per page.",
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
      "Read the tool guide for public links, source dates and data limits. The guide excludes private instructions.",
    properties: {},
    required: [],
    example: {},
  },
  {
    name: "get_portfolio_resume",
    title: "Read a résumé section",
    description:
      "Read a section or the complete text of the public résumé. The result includes the PDF link, SHA-256 hash, source date and attribution. Use search_portfolio to find keywords. This tool reads only the résumé.",
    properties: {
      section: {
        type: "string",
        enum: resumeSections,
        description: "Choose a section. The default is all.",
      },
    },
    required: [],
    example: { section: "skills" },
  },
  {
    name: "search_portfolio",
    title: "Search public portfolio evidence",
    description:
      "Search the résumé, biography, LinkedIn records, field notes and GitHub summaries by keyword or note ID. Each excerpt has a citation ID, link and source date. An empty result means the search found no matches in these sources.",
    properties: { query, page, limit },
    required: ["query"],
    example: { query: "AWS serverless", limit: 3 },
  },
  {
    name: "find_portfolio_projects",
    title: "Find public GitHub projects",
    description:
      "Search cached public GitHub repositories by keyword, exact name or language. The tool ranks results by stars and then activity. Use nextPage for more results. The tool cannot read files, issues, private repositories or other URLs. Use list_portfolio_projects to browse all public projects.",
    properties: {
      query,
      repo: {
        type: "string",
        minLength: 1,
        maxLength: 100,
        description:
          "Use the exact public repository name. Omit the owner and URL.",
      },
      language: {
        type: "string",
        minLength: 1,
        maxLength: 40,
        description:
          "Enter a language name such as TypeScript. The search ignores case.",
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
    return "Enter a search query.";
  for (const [key, value] of Object.entries(args)) {
    const rule = properties[key];
    if (rule.type === "integer") {
      if (
        typeof value !== "number" ||
        !Number.isInteger(value) ||
        value < rule.minimum! ||
        value > rule.maximum!
      )
        return `Invalid ${key}. Use an integer from ${rule.minimum} to ${rule.maximum}.`;
    } else if (
      typeof value !== "string" ||
      value.trim().length < (rule.minLength ?? 0) ||
      value.length > (rule.maxLength ?? 120) ||
      /[\u0000-\u001f\u007f]/.test(value) ||
      (rule.enum && !rule.enum.includes(value))
    )
      return `Invalid ${key}. Check its inputSchema.`;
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
