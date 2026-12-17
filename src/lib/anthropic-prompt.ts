import type { LanguageModelUsage, SystemModelMessage } from "ai";
import type { AnthropicLanguageModelOptions } from "@ai-sdk/anthropic";
import { terminalInstructions } from "../content/terminal-knowledge";

// Anthropic caches everything up to a breakpoint, including the tool schemas.
// Mark only static system blocks. Top-level automatic caching would move the
// breakpoint onto the question or tool results during a multi-step answer.
export function cachedSystem(content: string): SystemModelMessage {
  return {
    role: "system",
    content,
    providerOptions: {
      anthropic: {
        cacheControl: { type: "ephemeral", ttl: "5m" },
      } satisfies AnthropicLanguageModelOptions,
    },
  };
}

export const portfolioSystem = cachedSystem(terminalInstructions);

// AI SDK 7 sums usage across the tool loop. Never log the SDK response,
// which can contain the question, selected facts, tool inputs and output.
export function reportPromptCache(
  surface: "terminal" | "playground",
  { inputTokenDetails }: LanguageModelUsage,
) {
  const { cacheReadTokens, cacheWriteTokens } = inputTokenDetails;
  if (cacheReadTokens == null && cacheWriteTokens == null) return;
  const tokens = { read: cacheReadTokens ?? 0, write: cacheWriteTokens ?? 0 };
  console.info("anthropic_prompt_cache", { surface, ...tokens });
  return tokens;
}
