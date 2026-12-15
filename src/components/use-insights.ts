"use client";
import { createContext, useEffect, useState } from "react";
import { loadEncoder, type Encoder } from "@/lib/embeddings";
import { publicFacts, type Insights } from "@/lib/insight-data";
import { localInsight } from "@/lib/insight-search";
import { readSurface, updateSurface } from "@/lib/playground";
import type { View } from "@/lib/view-plan";

export const InsightData = createContext<Insights | null>(null);
let pending: Promise<Insights> | undefined;
let model: Promise<Encoder | undefined> | undefined;
function load() {
  return (pending ??= fetch("/api/insights", {
    signal: AbortSignal.timeout(6500),
  })
    .then(async (res) => {
      if (!res.ok) throw Error("Public portfolio unavailable");
      return (await res.json()) as Insights;
    })
    .catch(() => ({
      facts: publicFacts([]),
      projects: [],
      activity: null,
      recent: null,
    })));
}
function encoder() {
  return (model ??= fetch("/potion-2m-q8.bin", {
    cache: "force-cache",
    signal: AbortSignal.timeout(5000),
  })
    .then(async (res) => loadEncoder(await res.arrayBuffer()))
    .catch(() => undefined));
}
export function useInsights(enabled: boolean) {
  const [data, setData] = useState<Insights | null>(null);
  useEffect(() => {
    if (!enabled) return;
    void load().then(setData);
    void encoder();
  }, [enabled]);
  return data;
}
export async function answerLocally(query: string, view: View) {
  const [data, encode] = await Promise.all([load(), encoder()]);
  const result = localInsight(query, view, data, encode);
  return readSurface(updateSurface(result.view, result.answer));
}
