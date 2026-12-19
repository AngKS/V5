// Source measurements for both the written notes and the interactive charts.
// Traffic is decimal KB/s. Each test has its own population and units.
export const browserTrial = {
  total: 173,
  threshold: 0.6,
  selected: 141,
  correct: 137,
  warmMedianMs: 168,
  gemmaSteps: 37,
  taskDeltaSeconds: 0.7,
} as const;

export const gpuTrial = {
  fp16Ms: 98,
  int8Ms: 400,
  correct: 50,
  total: 54,
} as const;

export const routingTrial = {
  original: 7,
  ordered: 16,
  explicit: 18,
  total: 18,
} as const;

export const storageTrial = {
  turns: 23,
  writes: [2300, 7.5],
  reads: [7600, 25],
} as const;

export const startupTrial = { beforeKB: 2237, afterKB: 1649 } as const;

export function traffic(kb: number) {
  return kb >= 1000 ? kb / 1000 + " MB" : kb + " KB";
}
