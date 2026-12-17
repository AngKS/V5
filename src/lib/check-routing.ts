import {
  failureLabels,
  failureReason,
  routeQuestion,
  type Inference,
} from "./needle-routing";
import { original } from "./view-plan";
import type { RoutingEvent } from "./portfolio-analytics";

// Preview diagnostics use the normal worker and guarded HTTP endpoint. Keep
// their events isolated from real questions and never send the current view.
export async function checkRouting(
  infer: (query: string) => Promise<Inference | null>,
  signal: AbortSignal,
  onHandoff: () => void,
  request: typeof fetch = fetch,
) {
  const events: RoutingEvent[] = [];
  const question = "How was Sundown built?";
  let requests = 0;
  let failure = "The request did not complete.";
  const ask = (text: string) =>
    routeQuestion(
      text,
      original,
      signal,
      infer,
      (event) => events.push(event),
      async (url, init) => {
        if (text !== question || ++requests > 1)
          throw Error("Unexpected route");
        onHandoff();
        const res = await request(url, init);
        if (!res.ok && res.headers.has("X-Playground-Failure"))
          failure = failureLabels[failureReason(res)] + ".";
        else if (res.status === 503) {
          const message = await res.clone().text();
          failure = message.includes("isn't connected")
            ? "Anthropic is not configured for this deployment."
            : message.includes("temporarily unavailable")
              ? "The rate-limit check was unavailable."
              : "The provider did not return a valid answer.";
        } else
          failure = res.ok
            ? "Invalid A2UI response."
            : "HTTP " + res.status + ".";
        return res;
      },
    );
  await ask("show me your resume");
  if (events.join(",") !== "needle_decision")
    return "Needle did not resolve the résumé question locally.";
  const response = await ask(question);
  if (requests !== 1)
    return "Needle answered the first question. The second question did not reach Anthropic.";
  if (
    events.join(",") !== "needle_decision,llm_handoff,llm_success" ||
    !response.answer.trim()
  )
    return "Needle answered the first question. " + failure;
  const usage = response.promptUsage;
  return (
    "Passed. Needle answered the first question. Anthropic returned a valid A2UI response for the second." +
    (usage
      ? ` Anthropic read ${usage.read} tokens and wrote ${usage.write}.`
      : "")
  );
}
