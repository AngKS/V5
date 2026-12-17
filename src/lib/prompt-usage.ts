// Kept separate from the server prompt so the client only imports counters.
export const promptUsageHeader = "X-Prompt-Cache-Tokens";
export type PromptUsage = { read: number; write: number };

export function readPromptUsage(value: string | null): PromptUsage | undefined {
  if (!value) return;
  try {
    const { read, write } = JSON.parse(value);
    if (
      Number.isSafeInteger(read) &&
      read >= 0 &&
      Number.isSafeInteger(write) &&
      write >= 0
    )
      return { read, write };
  } catch {
    // Missing telemetry should never invalidate a portfolio answer.
  }
}
