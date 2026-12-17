import assert from "node:assert/strict";
import { test } from "node:test";
import {
  activateAnalytics,
  guideTiming,
  trackPortfolioEvent,
  trackPortfolioPage,
} from "../src/lib/portfolio-analytics";

test("portfolio tracking minimizes payloads and ignores opted-out or preview traffic", () => {
  const payloads: Record<string, unknown>[] = [];
  const originalWindow = Object.getOwnPropertyDescriptor(globalThis, "window");
  const originalNavigator = Object.getOwnPropertyDescriptor(
    globalThis,
    "navigator",
  );
  const location = { hostname: "preview.vercel.app" };
  const privacy = {
    globalPrivacyControl: false,
    doNotTrack: null as string | null,
  };
  Object.defineProperty(globalThis, "navigator", {
    configurable: true,
    value: privacy,
  });
  Object.defineProperty(globalThis, "window", {
    configurable: true,
    value: {
      location,
      umami: {
        track: (
          transform: (
            input: Record<string, unknown>,
          ) => Record<string, unknown>,
        ) => {
          payloads.push(
            transform({
              website: "test",
              language: "en",
              screen: "1440x900",
              referrer: "https://example.com/private?token=secret",
              url: "/customer-private?email=personal#fragment",
              distinctId: "unexpected-id",
            }),
          );
        },
      },
    },
  });

  try {
    trackPortfolioEvent("resume_clicked", "pdf", "hero");
    location.hostname = "www.thatasiandude.com";
    privacy.globalPrivacyControl = true;
    trackPortfolioEvent("resume_clicked", "pdf", "hero");
    assert.equal(payloads.length, 0);

    privacy.globalPrivacyControl = false;
    trackPortfolioPage("/customer-private");
    for (let i = 0; i < 8; i++)
      trackPortfolioEvent(
        "outbound_clicked",
        "mailto:personal@example.com",
        "footer",
      );
    assert.equal(payloads.length, 0);
    activateAnalytics();

    assert.equal(payloads.length, 4);
    assert.equal(payloads[0].url, "/404");
    assert.equal(payloads[0].referrer, "https://example.com");
    assert.equal(payloads[0].distinctId, undefined);
    assert.deepEqual(payloads[1].data, {
      target: undefined,
      placement: "footer",
    });

    guideTiming("model_ready", performance.now() - 1300);
    assert.deepEqual(payloads[4].data, {
      target: "model_ready",
      placement: "under_3s",
    });
    assert.equal(payloads[4].name, "guide_timing");
    trackPortfolioPage("/playground");
    for (let i = 0; i < 6; i++)
      trackPortfolioEvent("needle_decision", "private-text", "profile");
    const decisions = payloads.filter(
      (event) => event.name === "needle_decision",
    );
    assert.equal(decisions.length, 6);
    assert.ok(
      decisions.every((event) => event.url === "/playground" && !event.data),
    );
    trackPortfolioEvent("llm_failed", "access", "private-text");
    assert.deepEqual(payloads.at(-1)?.data, { target: "access" });
    trackPortfolioEvent("llm_failed", "private-text");
    assert.equal(payloads.at(-1)?.data, undefined);
    const beforeOptOut = payloads.length;
    privacy.doNotTrack = "1";
    trackPortfolioEvent("llm_handoff");
    guideTiming("layout", performance.now());
    trackPortfolioEvent("resume_clicked", "pdf", "about");
    assert.equal(payloads.length, beforeOptOut);
  } finally {
    if (originalWindow)
      Object.defineProperty(globalThis, "window", originalWindow);
    else Reflect.deleteProperty(globalThis, "window");
    if (originalNavigator)
      Object.defineProperty(globalThis, "navigator", originalNavigator);
    else Reflect.deleteProperty(globalThis, "navigator");
  }
});
