import { anthropic } from "@ai-sdk/anthropic";
import { isStepCount, streamText } from "ai";
import { portfolioSystem, reportPromptCache } from "@/lib/anthropic-prompt";
import { questionRefusal, validateQuestion } from "@/lib/terminal";
import { reserveQuestion } from "@/lib/terminal-guard";
import { playgroundResponse } from "@/lib/playground-model";
import { terminalTools } from "@/lib/terminal-tools";

export const runtime = "nodejs";
export const maxDuration = 30;
const MODEL = "claude-haiku-5-5";
const headers = {
  "Cache-Control": "no-store",
  "Content-Type": "text/plain; charset=utf-8",
  "X-Content-Type-Options": "nosniff",
};
const fail = (
  text: string,
  status: number,
  retryAfter?: number,
  reason?: "configuration" | "firewall",
) =>
  new Response(text, {
    status,
    headers: {
      ...headers,
      ...(reason ? { "X-Playground-Failure": reason } : {}),
      ...(retryAfter ? { "Retry-After": String(retryAfter) } : {}),
    },
  });

export async function POST(request: Request) {
  // Browser-origin checks reduce cross-site abuse; they are not authentication.
  const origin = request.headers.get("origin");
  const url = new URL(request.url);
  // Next's standalone listener can report its wildcard bind address here.
  // Only accept the actual host of a same-origin browser request in that case.
  const host = request.headers.get("host");
  const samePreview =
    process.env.VERCEL !== "1" &&
    url.hostname === "0.0.0.0" &&
    request.headers.get("sec-fetch-site") === "same-origin" &&
    !!host &&
    (origin === "https://" + host || origin === "http://" + host);
  if (
    !origin ||
    (origin !== url.origin && !samePreview) ||
    ["cross-site", "same-site"].includes(
      request.headers.get("sec-fetch-site") ?? "",
    )
  )
    return fail("This terminal only accepts questions from its own site.", 403);
  if (
    request.headers.get("content-type")?.split(";")[0].trim().toLowerCase() !==
    "application/json"
  )
    return fail("Send a JSON question.", 415);
  if (Number(request.headers.get("content-length")) > 4096)
    return fail("Question too long.", 413);

  let question: string | null;
  const reader = request.body?.getReader();
  if (!reader) return fail("A question is required.", 400);
  const readSignal = AbortSignal.any([
    request.signal,
    AbortSignal.timeout(3000),
  ]);
  const cancelRead = () => {
    void reader.cancel().catch(() => {});
  };
  readSignal.addEventListener("abort", cancelRead, { once: true });
  try {
    readSignal.throwIfAborted();
    const decoder = new TextDecoder("utf-8", { fatal: true });
    let body = "",
      bytes = 0;
    while (true) {
      const { done, value } = await reader.read();
      readSignal.throwIfAborted();
      if (done) break;
      bytes += value.byteLength;
      if (bytes > 4096) {
        void reader.cancel().catch(() => {});
        return fail("Question too long.", 413);
      }
      body += decoder.decode(value, { stream: true });
    }
    question = validateQuestion(JSON.parse(body + decoder.decode()));
  } catch {
    return fail(
      "Invalid question. Send one plain-text question of 1–600 characters.",
      400,
    );
  } finally {
    readSignal.removeEventListener("abort", cancelRead);
    reader.releaseLock();
  }
  if (!question || question.length > 600)
    return fail("Ask a question of 1–600 characters.", 400);
  const playground = request.headers.has("x-playground-view");
  const refusal = questionRefusal(question, playground);
  if (refusal) return fail(refusal, 422);
  if (!process.env.ANTHROPIC_API_KEY?.trim())
    return fail(
      "The Q&A uplink isn't connected yet. Meanwhile, try cat hello.txt or cat resume.pdf.",
      503,
      undefined,
      "configuration",
    );

  const permit = await reserveQuestion(request);
  if (!permit.allowed)
    return fail(
      permit.status === 429
        ? `The uplink has reached its limit. Try again in ${permit.retryAfter} seconds. Local commands still work.`
        : "The Q&A uplink is temporarily unavailable. Please try again later; local commands still work.",
      permit.status,
      permit.retryAfter,
      permit.status === 503 ? "firewall" : undefined,
    );

  if (playground)
    return playgroundResponse(request, question, anthropic(MODEL));

  const abort = new AbortController();
  const signal = AbortSignal.any([
    request.signal,
    abort.signal,
    AbortSignal.timeout(20_000),
  ]);
  const encoder = new TextEncoder();
  let cancelled = false;
  const stream = new ReadableStream<Uint8Array>({
    async start(controller) {
      let hasText = false;
      let characters = 0;
      const send = (text: string) => {
        if (!cancelled) controller.enqueue(encoder.encode(text));
      };
      try {
        signal.throwIfAborted();
        const result = streamText({
          model: anthropic(MODEL),
          instructions: portfolioSystem,
          onEnd: ({ usage }) => {
            reportPromptCache("terminal", usage);
          },
          prompt: question,
          tools: terminalTools(),
          stopWhen: isStepCount(3),
          // Two bounded read-only lookup rounds, then an answer with tools disabled.
          prepareStep: ({ stepNumber }) =>
            stepNumber > 1 ? { toolChoice: "none" } : {},
          toolCallConcurrency: 2,
          maxOutputTokens: 400,
          maxRetries: 0,
          onError: () => {},
          abortSignal: signal,
          providerOptions: {
            anthropic: { thinking: { type: "disabled" }, effort: "low" },
          },
        });
        for await (const part of result.stream) {
          if (cancelled) break;
          if (part.type === "error" || part.type === "abort")
            throw new Error("Uplink interrupted");
          if (part.type === "finish") {
            if (["error", "interrupted"].includes(part.finishReason))
              throw new Error("Uplink interrupted");
            if (part.finishReason === "length")
              send("\n[Answer length limit reached.]");
          }
          if (part.type === "text-delta") {
            hasText = true;
            const text = part.text.slice(0, 2400 - characters);
            characters += text.length;
            send(text);
            if (characters >= 2400) {
              abort.abort();
              send("\n[Answer length limit reached.]");
              break;
            }
          }
        }
        if (!hasText && !cancelled) throw new Error("Empty reply");
      } catch {
        send("\n[Uplink interrupted. Please try again shortly.]");
      } finally {
        abort.abort();
        if (!cancelled) controller.close();
      }
    },
    cancel() {
      cancelled = true;
      abort.abort();
    },
  });
  return new Response(stream, { headers });
}
