import { tools } from "./guide";
import {
  localAnswer,
  localView,
  readSurface,
  updateSurface,
} from "./playground";
import type { View } from "./view-plan";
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

export async function routeQuestion(
  query: string,
  view: View,
  signal: AbortSignal,
  infer: (query: string) => Promise<Inference | null>,
  count: (event: RoutingEvent) => void,
  request: typeof fetch = fetch,
) {
  const result = await infer(query);
  signal.throwIfAborted();
  if (!result) {
    count("needle_unavailable");
    return {
      ...localSurface(localView(query, view)),
      notice: "Needle is unavailable. Showing a local match.",
    };
  }
  const choice = needleChoice(result);
  if (choice >= 0) {
    count("needle_decision");
    return { ...localSurface(localView(query, view, choice)), notice: "" };
  }
  count("llm_handoff");
  let notice = "AI is unavailable. Showing a local match.";
  try {
    const response = await request("/api/terminal", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "x-playground-view": JSON.stringify(view),
      },
      body: JSON.stringify({ question: query }),
      signal: AbortSignal.any([signal, AbortSignal.timeout(24000)]),
    });
    if (response.ok) {
      const result = readSurface(await response.json());
      signal.throwIfAborted();
      count("llm_success");
      return { ...result, notice: "" };
    }
    if (response.status === 422)
      notice =
        "Try a question about Kah Shin’s experience, projects or writing.";
    if (response.status === 429)
      notice = "AI requests are at their limit. Showing a local match.";
  } catch {
    signal.throwIfAborted();
  }
  count("llm_failed");
  return { ...localSurface(localView(query, view)), notice };
}
