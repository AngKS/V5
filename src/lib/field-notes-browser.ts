import { injectSpeedInsights } from "@vercel/speed-insights";
import {
  activateAnalytics,
  analyticsHostname,
  analyticsId,
  analyticsPermitted,
  deactivateAnalytics,
  trackPortfolioClick,
  trackPortfolioPage,
} from "./portfolio-analytics";

injectSpeedInsights({ route: "/knowledge", framework: "next" });

if (analyticsPermitted()) {
  trackPortfolioPage("/knowledge");
  for (const event of ["click", "auxclick"] as const)
    document.addEventListener(event, trackPortfolioClick, {
      capture: true,
      passive: true,
    });
  const script = document.createElement("script");
  script.src = "https://cloud.umami.is/script.js";
  script.referrerPolicy = "origin";
  Object.assign(script.dataset, {
    websiteId: analyticsId,
    domains: analyticsHostname,
    autoTrack: "false",
    excludeHash: "true",
    excludeSearch: "true",
    doNotTrack: "true",
  });
  script.onload = activateAnalytics;
  script.onerror = deactivateAnalytics;
  document.head.append(script);
}

// Preview only. A slow event's target need not be the script that delayed it.
// Report overlapping work in this tab without sending text, URLs or selectors.
if (
  process.env.VERCEL_ENV === "preview" &&
  typeof PerformanceObserver !== "undefined" &&
  PerformanceObserver.supportedEntryTypes?.includes("event")
) {
  type Frame = PerformanceEntry & {
    scripts: Array<PerformanceEntry & { sourceURL: string }>;
  };
  let lastInteraction = 0;
  new PerformanceObserver((list) => {
    for (const event of list.getEntries() as PerformanceEventTiming[]) {
      const delay = event.processingStart - event.startTime;
      if (
        !event.interactionId ||
        event.interactionId === lastInteraction ||
        delay < 100
      )
        continue;
      lastInteraction = event.interactionId;
      const overlaps = (entry: PerformanceEntry) =>
        entry.startTime < event.processingStart &&
        entry.startTime + entry.duration > event.startTime;
      const frames = performance.getEntriesByType(
        "long-animation-frame",
      ) as Frame[];
      const scripts = frames.filter(overlaps).flatMap((frame) =>
        frame.scripts.filter(overlaps).map((script) => {
          const url = URL.parse?.(script.sourceURL);
          const source = !url
            ? "unknown"
            : url.hostname === "vercel.live"
              ? "Vercel toolbar"
              : url.origin !== location.origin
                ? "third party"
                : url.pathname.startsWith("/_vercel/")
                  ? "Vercel"
                  : "site";
          return { source, durationMs: Math.round(script.duration) };
        }),
      );
      console.warn("Field notes input delay", {
        event: event.name,
        delayMs: Math.round(delay),
        handlerMs: Math.round(event.processingEnd - event.processingStart),
        scripts,
      });
    }
  }).observe({ type: "event", buffered: true });
}
