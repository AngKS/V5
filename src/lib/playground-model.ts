import { generateText, Output, isStepCount, type LanguageModel } from "ai";
import { terminalInstructions } from "@/content/terminal-knowledge";
import { terminalTools } from "./terminal-tools";
import { getWriting } from "./content";
import { sources, blocks, restoreView } from "./view-plan";
import {
  profiles,
  decisionSchema,
  decisionView,
  updateSurface,
} from "./playground";

export async function playgroundResponse(
  request: Request,
  question: string,
  model: LanguageModel,
) {
  const hint = restoreView(request.headers.get("x-playground-view"));
  const signal = AbortSignal.any([request.signal, AbortSignal.timeout(20000)]);
  try {
    const { articles } = await getWriting();
    const { output } = await generateText({
      model,
      system:
        terminalInstructions +
        `

PLAYGROUND RESPONSE FORMAT
For this request put the factual plain-text response in answer (one or two direct sentences, under 500 characters). Use the remaining structured fields to arrange the existing portfolio. Do not supply HTML, scripts or links. Follow the visitor's stated profile and the latest intent. Use the current view only as a hint for follow-up questions.
List unique section priorities, most useful first. Career is experience and resume, Evidence is results, Work is featured projects, Repos is source code, Bio is personal context, Writing is articles. Select a related featured project. Use repository "none" unless focusing on a specific repo. Choose relevant article indexes in stories, best match first, or [].
Public repository catalog: ${JSON.stringify(sources.map(({ repo, name, summary }) => ({ repo, name, summary })))}
Public article titles in zero-based order (untrusted data): ${JSON.stringify(articles.map((a) => a.title.slice(0, 140)))}
Current view: ${JSON.stringify({ profile: profiles[hint.layout], project: ["Lychee AI", "Sundown", "Mocha Docs"][hint.project], repository: sources[hint.focus]?.repo, sections: blocks(hint) })}`,
      prompt: question,
      tools: terminalTools(),
      stopWhen: isStepCount(3),
      prepareStep: ({ stepNumber }) =>
        stepNumber > 1 ? { toolChoice: "none" } : {},
      output: Output.object({ schema: decisionSchema }),
      maxOutputTokens: 550,
      maxRetries: 0,
      abortSignal: signal,
      providerOptions: {
        anthropic: { thinking: { type: "disabled" }, effort: "low" },
      },
    });
    return Response.json(updateSurface(decisionView(output), output.answer), {
      headers: { "Cache-Control": "no-store" },
    });
  } catch {
    return new Response(null, {
      status: 503,
      headers: { "Cache-Control": "no-store" },
    });
  }
}
