import { useEffect, useRef, useState } from "react";
import { tools } from "@/lib/guide";
import {
  guideTiming,
  trackPortfolioEvent as track,
} from "@/lib/portfolio-analytics";
import type { Inference } from "@/lib/needle-routing";

export function useNeedle(enabled: boolean) {
  const [progress, setProgress] = useState<{
    loaded: number;
    total: number;
  } | null>(null);
  const current = useRef<Worker | null>(null);
  const pending = useRef<((answer: Inference | null) => void) | null>(null);
  useEffect(() => {
    if (!enabled) return;
    let timer = 0;
    const started = performance.now();
    function stop() {
      clearTimeout(timer);
      current.current?.terminate();
      current.current = null;
      pending.current?.(null);
      pending.current = null;
    }
    function fail() {
      track("guide_step", "needle_failed");
      setProgress(null);
      stop();
    }
    function watch() {
      clearTimeout(timer);
      timer = window.setTimeout(fail, 60000);
    }
    try {
      const w = new Worker("/guide-worker.js");
      current.current = w;
      w.onerror = fail;
      w.onmessage = ({ data }) => {
        if (current.current !== w) return;
        if (data.failed) return fail();
        if (data.total) {
          setProgress({ loaded: data.loaded, total: data.total });
          watch();
          return;
        }
        setProgress(null);
        if (data.phase === "ready") {
          guideTiming("model_ready", started);
          clearTimeout(timer);
        } else if (data.phase) watch();
        else {
          clearTimeout(timer);
          guideTiming("inference", performance.now() - data.ms);
          pending.current?.({ name: data.name, confidence: data.confidence });
          pending.current = null;
        }
      };
      watch();
      track("guide_step", "preload");
      w.postMessage({ preload: true });
    } catch {
      fail();
    }
    return stop;
  }, [enabled]);
  function infer(query: string) {
    return new Promise<Inference | null>((resolve) => {
      const worker = current.current;
      if (!worker || pending.current) return resolve(null);
      pending.current = resolve;
      worker.postMessage({ query, tools });
    });
  }
  return { progress, infer };
}
