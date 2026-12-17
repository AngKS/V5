export const analyticsId = "4d01b6f6-daec-4914-b416-9e58384f523a";
export const analyticsHostname = "www.thatasiandude.com";

export const routingEvents = [
  "needle_decision",
  "local_layout",
  "layout_cache_hit",
  "llm_skipped",
  "needle_unavailable",
  "llm_handoff",
  "llm_success",
  "llm_failed",
] as const;
export type RoutingEvent = (typeof routingEvents)[number];

const eventNames = [
  ...routingEvents,
  "guide_step",
  "guide_timing",
  "guide_layout",
  "guide_action",
  "section_viewed",
  "project_viewed",
  "navigation_clicked",
  "outbound_clicked",
  "resume_clicked",
  "contact_clicked",
  "disclosure_changed",
  "interface_action",
  "archive_page_requested",
  "archive_load_failed",
  "engine_station_selected",
  "engine_render_unavailable",
] as const;

type EventName = (typeof eventNames)[number];
type Page = "/" | "/playground" | "/engine" | "/knowledge" | "/404";
type TrackerPayload = Record<string, unknown>;
type AnalyticsEntry = {
  page: Page;
  name?: EventName;
  data?: { target?: string; placement?: string };
};

declare global {
  interface Window {
    umami?: {
      track: (
        transform: (payload: TrackerPayload) => TrackerPayload,
      ) => Promise<unknown> | void;
    };
  }
}

const pageTitles: Record<Page, string> = {
  "/": "Portfolio",
  "/playground": "Playground",
  "/engine": "Engine room",
  "/knowledge": "Field notes",
  "/404": "Page not found",
};

const pending: AnalyticsEntry[] = [];
const counts = new Map<string, number>();
let currentPage: Page | undefined;
let pageEvents = 0;
let ready = false;
let failed = false;

export function analyticsPermitted() {
  if (typeof window === "undefined") return false;
  const privacy = navigator as Navigator & { globalPrivacyControl?: boolean };
  return (
    window.location.hostname === analyticsHostname &&
    !privacy.globalPrivacyControl &&
    privacy.doNotTrack !== "1" &&
    privacy.doNotTrack !== "yes"
  );
}

export function analyticsPage(pathname: string): Page {
  if (
    pathname === "/" ||
    pathname === "/engine" ||
    pathname === "/playground" ||
    pathname === "/knowledge"
  )
    return pathname;
  return "/404";
}

function analyticsReferrer(value: unknown): string {
  if (typeof value !== "string" || !value) return "";
  try {
    const referrer = new URL(value);
    if (referrer.protocol !== "https:" && referrer.protocol !== "http:")
      return "";
    if (referrer.hostname === analyticsHostname)
      return new URL(analyticsPage(referrer.pathname), referrer.origin).href;
    return referrer.origin;
  } catch {
    return "";
  }
}

function send(entry: AnalyticsEntry) {
  try {
    void Promise.resolve(
      window.umami?.track(({ language, screen, website, referrer }) => ({
        website,
        language,
        screen,
        referrer: analyticsReferrer(referrer),
        hostname: analyticsHostname,
        title: pageTitles[entry.page],
        url: entry.page,
        ...(entry.name && { name: entry.name, data: entry.data }),
      })),
    ).catch(() => {});
  } catch {
    // Analytics should never interrupt an interaction.
  }
}

function enqueue(entry: AnalyticsEntry) {
  if (failed || !analyticsPermitted()) return;
  if (ready) send(entry);
  else if (pending.length < 24) pending.push(entry);
}

export function trackPortfolioPage(pathname: string) {
  const page = analyticsPage(pathname);
  if (page === currentPage) return;
  currentPage = page;
  counts.clear();
  pageEvents = 0;
  enqueue({ page });
}

function safeLabel(value?: string) {
  return value && /^[a-z0-9][a-z0-9._-]{0,49}$/.test(value) ? value : undefined;
}

export function trackPortfolioEvent(
  name: EventName,
  target?: string,
  placement?: string,
) {
  if (failed || !analyticsPermitted()) return;
  const page = currentPage ?? analyticsPage(window.location.pathname);
  if (!currentPage) trackPortfolioPage(page);
  // Count each completed routing step once, even after repeated identical
  // decisions. No prompt, confidence, profile or distinctive label is sent.
  if (routingEvents.some((event) => event === name)) {
    if (
      name === "llm_failed" &&
      target &&
      /^(configuration|access|firewall|rate_limit|origin|scope|invalid|provider|network|timeout)$/.test(
        target,
      )
    )
      enqueue({ page, name, data: { target } });
    else enqueue({ page, name });
    return;
  }
  const data = { target: safeLabel(target), placement: safeLabel(placement) };
  const key = JSON.stringify([name, data.target, data.placement]);
  const count = counts.get(key) ?? 0;
  if (count >= 3 || pageEvents >= 48) return;
  counts.set(key, count + 1);
  pageEvents++;
  enqueue({ page, name, data });
}

export function analyticsAttributes(
  name: EventName,
  target?: string,
  placement?: string,
) {
  return {
    "data-portfolio-event": name,
    "data-portfolio-target": target,
    "data-portfolio-placement": placement,
  };
}

export function trackPortfolioClick(event: MouseEvent) {
  if (
    !event.isTrusted ||
    event.defaultPrevented ||
    (event.type === "auxclick" && event.button !== 1) ||
    !(event.target instanceof Element)
  )
    return;
  const element = event.target.closest<HTMLElement>("[data-portfolio-event]");
  if (
    element &&
    !element.closest('[disabled], [aria-disabled="true"], [inert]')
  )
    trackAnalyticsElement(element);
}

export function trackAnalyticsElement(element: HTMLElement) {
  const { portfolioEvent, portfolioTarget, portfolioPlacement } =
    element.dataset;
  const event = eventNames.find((name) => name === portfolioEvent);
  if (event) trackPortfolioEvent(event, portfolioTarget, portfolioPlacement);
}

export function activateAnalytics() {
  if (!window.umami || !analyticsPermitted()) {
    deactivateAnalytics();
    return;
  }
  ready = true;
  pending.splice(0).forEach(send);
}

export function deactivateAnalytics() {
  failed = true;
  pending.length = 0;
}

// Keep exact measurement data local and send only bounded latency bands.
export function guideTiming(
  stage: "model_ready" | "inference" | "layout",
  start: number,
) {
  const duration = Math.max(0, performance.now() - start);
  try {
    performance.clearMeasures("guide:" + stage);
    performance.measure("guide:" + stage, { start, duration });
  } catch {}
  const band =
    duration < 250
      ? "under_250ms"
      : duration < 1000
        ? "under_1s"
        : duration < 3000
          ? "under_3s"
          : duration < 10000
            ? "under_10s"
            : "over_10s";
  trackPortfolioEvent("guide_timing", stage, band);
}
