"use client";

import Script from "next/script";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";
import {
  activateAnalytics,
  analyticsHostname,
  analyticsPermitted,
  deactivateAnalytics,
  trackAnalyticsElement,
  trackPortfolioEvent,
  trackPortfolioPage,
} from "@/lib/portfolio-analytics";

const visibilityTime = 800;

function observeViews() {
  if (!("IntersectionObserver" in window)) return;
  const remaining = new Set<HTMLElement>();
  const seen = new Set<string>();
  const timers = new Map<Element, number>();
  const cancel = (element: Element) => {
    clearTimeout(timers.get(element));
    timers.delete(element);
  };
  const observer = new IntersectionObserver(
    (entries) => {
      for (const { target, intersectionRatio } of entries) {
        const element = target as HTMLElement;
        if (intersectionRatio < 0.5 || document.hidden) {
          cancel(element);
          continue;
        }
        if (timers.has(element) || !remaining.has(element)) continue;
        timers.set(
          element,
          window.setTimeout(() => {
            cancel(element);
            if (
              document.hidden ||
              !element.isConnected ||
              element.closest("[inert]")
            )
              return;
            const { portfolioView, portfolioViewKind } = element.dataset;
            trackPortfolioEvent(
              portfolioViewKind === "project"
                ? "project_viewed"
                : "section_viewed",
              portfolioView,
            );
            remaining.delete(element);
            observer.unobserve(element);
          }, visibilityTime),
        );
      }
    },
    { threshold: 0.5 },
  );
  const observeRemaining = () => {
    observer.disconnect();
    for (const element of timers.keys()) cancel(element);
    if (!document.hidden)
      remaining.forEach((element) => observer.observe(element));
  };
  const addTargets = (root: Document | Element) => {
    for (const element of root.querySelectorAll<HTMLElement>(
      "[data-portfolio-view]",
    )) {
      const id = element.dataset.portfolioView;
      if (!id || seen.has(id) || remaining.has(element)) continue;
      remaining.add(element);
      if (!document.hidden) observer.observe(element);
    }
  };
  addTargets(document);
  const carousel = document.querySelector(".repo-window");
  const carouselObserver =
    carousel &&
    new MutationObserver(() => {
      for (const element of remaining) {
        if (element.isConnected) continue;
        observer.unobserve(element);
        cancel(element);
        remaining.delete(element);
      }
      addTargets(carousel);
    });
  if (carousel && carouselObserver)
    carouselObserver.observe(carousel, { childList: true, subtree: true });
  const intro = document.querySelector(".intro-content");
  const introObserver = intro && new MutationObserver(observeRemaining);
  if (intro && introObserver)
    introObserver.observe(intro, {
      attributes: true,
      attributeFilter: ["inert"],
    });
  observeRemaining();
  document.addEventListener("visibilitychange", observeRemaining);
  return () => {
    observer.disconnect();
    introObserver?.disconnect();
    carouselObserver?.disconnect();
    for (const element of timers.keys()) cancel(element);
    document.removeEventListener("visibilitychange", observeRemaining);
  };
}

export function PortfolioAnalytics() {
  const [enabled, setEnabled] = useState(false);
  const pathname = usePathname();

  useEffect(() => {
    setEnabled(analyticsPermitted());
  }, []);

  useEffect(() => {
    if (!enabled) return;
    trackPortfolioPage(pathname);
    return observeViews();
  }, [enabled, pathname]);

  useEffect(() => {
    if (!enabled) return;
    const onClick = (event: MouseEvent) => {
      if (
        !event.isTrusted ||
        event.defaultPrevented ||
        (event.type === "auxclick" && event.button !== 1) ||
        !(event.target instanceof Element)
      )
        return;
      const element = event.target.closest<HTMLElement>(
        "[data-portfolio-event]",
      );
      if (
        element &&
        !element.closest('[disabled], [aria-disabled="true"], [inert]')
      )
        trackAnalyticsElement(element);
    };
    const onToggle = (event: Event) => {
      const element = event.target;
      if (
        element instanceof HTMLDetailsElement &&
        element.dataset.portfolioDisclosure
      )
        trackPortfolioEvent(
          "disclosure_changed",
          element.dataset.portfolioDisclosure,
          element.open ? "open" : "closed",
        );
    };
    document.addEventListener("click", onClick, {
      capture: true,
      passive: true,
    });
    document.addEventListener("auxclick", onClick, {
      capture: true,
      passive: true,
    });
    document.addEventListener("toggle", onToggle, true);
    return () => {
      document.removeEventListener("click", onClick, true);
      document.removeEventListener("auxclick", onClick, true);
      document.removeEventListener("toggle", onToggle, true);
    };
  }, [enabled]);

  if (!enabled) return null;
  return (
    <Script
      id="umami-portfolio"
      src="https://cloud.umami.is/script.js"
      strategy="lazyOnload"
      data-website-id="4d01b6f6-daec-4914-b416-9e58384f523a"
      data-domains={analyticsHostname}
      data-auto-track="false"
      data-exclude-hash="true"
      data-exclude-search="true"
      data-do-not-track="true"
      referrerPolicy="origin"
      onReady={activateAnalytics}
      onError={deactivateAnalytics}
    />
  );
}
