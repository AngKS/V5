import { tools } from "./guide";
import {
  localAnswer,
  localView,
  readSurface,
  updateSurface,
} from "./playground";
import { repoIndex, type View } from "./view-plan";
import { LayoutCache, queryKey } from "./layout-cache";
import {
  promptUsageHeader,
  readPromptUsage,
  type PromptUsage,
} from "./prompt-usage";
import { questionRefusal } from "./terminal";
import type { RoutingEvent } from "./portfolio-analytics";

export type Inference = { name: string | null; confidence: number };
export const minimumConfidence = 0.6;

export function needleChoice(result: Inference) {
  const choice = tools.findIndex((tool) => tool.name === result.name);
  if (
    choice < 0 ||
    !Number.isFinite(result.confidence) ||
    result.confidence < minimumConfidence ||
    result.confidence > 1
  )
    return -1;
  return choice;
}

export function localSurface(view: View) {
  return readSurface(updateSurface(view, localAnswer(view)));
}

export const failureLabels = {
  configuration: "This site has no connection to Anthropic",
  firewall: "The rate limit check failed",
  access: "Anthropic denied access",
  rate_limit: "You reached the request limit",
  origin: "The site rejected the request origin",
  scope: "This site only answers questions about the portfolio",
  invalid: "The answer did not match the A2UI format",
  provider: "Anthropic is unavailable",
  network: "The connection failed",
  timeout: "The request timed out",
} as const;
export type Failure = keyof typeof failureLabels;
export function failureReason(response: Response): Failure {
  const code = response.headers.get("X-Playground-Failure");
  if (code && Object.hasOwn(failureLabels, code)) return code as Failure;
  switch (response.status) {
    case 403:
      return "origin";
    case 422:
      return "scope";
    case 429:
      return "rate_limit";
    case 504:
      return "timeout";
    default:
      return "provider";
  }
}

// High precision layout vocabulary is a separate local path. A weak Needle
// guess is never credited as a model decision just because a rule matched.
const layoutTopics = [
  /\b(recruiters?|hiring|hire|resume|cv|job history|work history|experience|career|roles?|internship|leadership|awards?|nominations?|grants?|achievements?|competitions?|hackathons?|president|cto|co-?founder|polytechnic|diploma|academic|education|coursework|qualifications|hacksingapore|polyhack|skills?|mindef|army|national service|ndp|national day parade|builder['’]?s lodge|fwd|fi chatbot|voice[ -]?bot|thai sentiment|apple|groundcrew|sutd|degree)\b|résumé/i,
  /\b(engineering manager|github|code|tech stack|architecture|machine learning|computer vision|infrastructure|repositories|repository|repos?|projects?|contributions?|contributed|commits?|pull requests?|programming languages?|stars?|starred|lychee|benchmarks?|webgpu|indexeddb|createartifact|field notes?|engineering notes?|implementations?|system diagrams?|lessons?|learnings|snap\s*(?:and|&|\+)\s*solve|robotics|webcam game|pose (tracking|controls)|(?:deep learning|mcp|ai agents?) workshops?|mindful beans|dothi|sundown|demos?|readmes?|project archive)\b/i,
  /\b(business owner|client results?|impact|metrics?|outcomes?|case stud(?:y|ies)|acquisition|mocha docs)\b/i,
  /\b(exploring|explore|blog|writing|medium|articles?|posts?|hobbies|interests?)\b/i,
];
const contextual =
  /\b(that (?:one|project|repo)|those|these|this one|previous|another|tell me more|it|them)\b/i;
const complex =
  /\b(why|recommend\w*|would|should|best for|trade.?offs?|before|after|how (?:did|was|many years|long)|explain|which of|both|difference between|instead of|except|without|avoid|never|not|don['’]t)\b/i;
function portfolioIntent(query: string) {
  if (complex.test(query) || contextual.test(query) || query.length > 150)
    return null;
  const hits = layoutTopics.flatMap((pattern, i) =>
    pattern.test(query) ? [i] : [],
  );
  if (hits.length > 1) return null;
  if (!hits.length && repoIndex(query) >= 0) return 1;
  return hits[0] ?? -1;
}

export class RoutingSession {
  readonly cache = new LayoutCache();
  private retryAt = 0;
  constructor(readonly remoteEnabled: boolean) {}
  get available() {
    return this.remoteEnabled && Date.now() >= this.retryAt;
  }
  pause(reason: Failure, retryAfter?: string | null) {
    if (reason === "scope" || reason === "invalid") return;
    const seconds =
      reason === "configuration" || reason === "access"
        ? 300
        : reason === "rate_limit" || reason === "firewall"
          ? 60
          : 15;
    const delay = Math.min(600, Math.max(seconds, Number(retryAfter) || 0));
    this.retryAt = Date.now() + delay * 1000;
  }
}
type LocalResolver = (
  query: string,
  view: View,
) => Promise<ReturnType<typeof localSurface>>;

export async function routeQuestion(
  query: string,
  view: View,
  signal: AbortSignal,
  infer: (query: string) => Promise<Inference | null>,
  count: (event: RoutingEvent, reason?: Failure) => void,
  request: typeof fetch = fetch,
  session?: RoutingSession,
  resolve?: LocalResolver,
): Promise<
  ReturnType<typeof localSurface> & {
    notice: string;
    promptUsage?: PromptUsage;
  }
> {
  const key =
    session && !contextual.test(query) ? await queryKey(query) : undefined;
  signal.throwIfAborted();
  const cached = session?.cache.get(key, view, query);
  if (cached) {
    count("layout_cache_hit");
    return { ...cached, notice: "" };
  }
  const result = await infer(query);
  signal.throwIfAborted();
  const local = async (choice: number, notice = "", cache = false) => {
    const plan = localView(query, view, choice);
    const surface = resolve ? await resolve(query, plan) : localSurface(plan);
    signal.throwIfAborted();
    if (cache && !surface.answer.includes("unavailable"))
      session?.cache.put(key, view, surface, plan);
    return { ...surface, notice };
  };
  if (!result) {
    count("needle_unavailable");
    return local(
      -1,
      "Needle is unavailable. Your browser selected this result.",
    );
  }
  const intent = portfolioIntent(query);
  const choice = needleChoice(result);
  const refusal = questionRefusal(query, true);
  if (!refusal && choice >= 0 && (intent === choice || intent === -1)) {
    count("needle_decision");
    return local(choice, "", true);
  }
  if (
    !refusal &&
    intent !== null &&
    intent >= 0 &&
    tools.some((tool) => tool.name === result.name)
  ) {
    count("local_layout");
    return local(intent, "", true);
  }
  if (refusal || (session && !session.available)) {
    count("llm_skipped");
    return local(
      -1,
      refusal
        ? "Ask about Kah Shin's experience, projects or writing."
        : "Your browser selected this result.",
    );
  }
  count("llm_handoff");
  let reason: Failure = "network";
  const timeout = AbortSignal.timeout(24000);
  try {
    const response = await request("/api/terminal", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "x-playground-view": JSON.stringify(view),
      },
      body: JSON.stringify({ question: query }),
      signal: AbortSignal.any([signal, timeout]),
    });
    signal.throwIfAborted();
    if (response.ok) {
      reason = "invalid";
      const answer = readSurface(await response.json());
      signal.throwIfAborted();
      session?.cache.put(key, view, answer);
      count("llm_success");
      // Report provider tokens for this request only. The layout cache holds
      // just the validated answer, so a local replay never adds tokens.
      const promptUsage = readPromptUsage(
        response.headers.get(promptUsageHeader),
      );
      return { ...answer, notice: "", ...(promptUsage && { promptUsage }) };
    }
    reason = failureReason(response);
    session?.pause(reason, response.headers.get("retry-after"));
  } catch {
    signal.throwIfAborted();
    if (timeout.aborted) reason = "timeout";
    session?.pause(reason);
  }
  count("llm_failed", reason);
  return local(
    -1,
    failureLabels[reason] + ". Your browser selected this result.",
  );
}
