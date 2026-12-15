"use client";
import { timing } from "./motion";
import { useEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import {
  trackPortfolioEvent as track,
  guideTiming,
} from "@/lib/portfolio-analytics";
import { original, repoIndex } from "@/lib/view-plan";
import { useGuideLayout } from "./adaptive-page";
import { pandaPaths } from "@/content/panda";
import {
  Compass,
  X,
  ArrowRight,
  BriefcaseBusiness,
  CodeXml,
  Building2,
} from "lucide-react";
import {
  match,
  projectMatch,
  referral,
  routes,
  score,
  signals,
  tools,
  type Signal,
} from "@/lib/guide";
import "./portfolio-guide.css";

const key = "portfolio.guide.v2";
export function PortfolioGuide() {
  const dialog = useRef<HTMLDialogElement>(null);
  const trigger = useRef<HTMLButtonElement>(null);
  const worker = useRef<Worker | null>(null);
  const timeout = useRef<number>(0);
  const [past, setPast] = useState(false);
  const [history, setHistory] = useState<Signal[] | null>(null);

  const requestedProject = useRef(-1);
  const focus = useRef(-1);
  const { layout, apply, accepted, acknowledge: remember } = useGuideLayout();
  const sheet = useRef<HTMLDivElement>(null);
  const [personalise, setPersonalise] = useState(false);

  const [loading, setLoading] = useState(false);
  const [target, setTarget] = useState(-1);
  const [message, setMessage] = useState("");
  const [progress, setProgress] = useState<{
    loaded: number;
    total: number;
  } | null>(null);
  const [phase, setPhase] = useState("");
  const reveal = useRef<number>(0);
  const waiting = useRef(false);
  const { points, index } = score(history ?? []);
  function save(next: Signal[] | null) {
    setHistory(next);
    try {
      if (next) sessionStorage.setItem(key, JSON.stringify(next));
      else sessionStorage.removeItem(key);
    } catch {}
  }
  function toggleSuggestions(on: boolean) {
    const source = on ? referral(document.referrer) : undefined;
    save(on ? (source ? [source] : []) : null);
  }
  useEffect(() => {
    if (!accepted) return;
    try {
      const data = JSON.parse(sessionStorage.getItem(key) ?? "null");
      if (Array.isArray(data))
        setHistory(
          data.filter(
            (s) => typeof s === "string" && Object.hasOwn(signals, s),
          ),
        );
    } catch {}
  }, [accepted]);
  function acknowledge() {
    track("guide_step", "acknowledge");
    track("guide_step", personalise ? "suggestions_on" : "suggestions_off");
    toggleSuggestions(personalise);
    remember();
    start();
  }
  useEffect(() => {
    const update = () =>
      setPast((trigger.current?.getBoundingClientRect().bottom ?? 0) < 0);
    update();
    window.addEventListener("scroll", update, { passive: true });
    return () => {
      window.removeEventListener("scroll", update);
      worker.current?.terminate();
      clearTimeout(timeout.current);
      clearTimeout(reveal.current);
    };
  }, []);
  useEffect(() => {
    if (!history || !accepted) return;
    const record = (s: Signal) => {
      if (!history.includes(s)) {
        save([...history, s]);
      }
    };
    const click = (e: Event) => {
      if (!(e.target instanceof Element)) return;
      const href = e.target.closest("a")?.getAttribute("href");
      if (href === "/resume.pdf") record("Résumé link");
      else if (href === "/engine") record("Engine Room");
      else if (href?.startsWith("https://github.com/")) record("GitHub link");
      else if (href === "#contact" || href?.startsWith("mailto:"))
        record("Contact link");
      else if (href === "#writing") record("Writing");
      else if (href === "#about") record("About");
      else if (e.target.closest(".career-chapter:not([open]) summary"))
        record("Experience expanded");
    };
    let timer = 0;
    const hover = (e: Event) => {
      if (!(e.target instanceof Element)) return;
      const card = e.target.closest(".repo-card");
      if (!card) return;
      const id = card.querySelector("h3")?.dataset.portfolioView;
      clearTimeout(timer);
      timer = window.setTimeout(() => {
        if (
          !document.hidden &&
          card.isConnected &&
          (card.matches(":hover") || card.matches(":focus-within"))
        ) {
          if (id === "mocha-docs") record("Mocha Docs");
          if (id === "lychee-ai") record("Lychee AI");
        }
      }, 1800);
    };
    document.addEventListener("click", click, true);
    document.addEventListener("pointerover", hover);
    document.addEventListener("focusin", hover);
    return () => {
      document.removeEventListener("click", click, true);
      document.removeEventListener("pointerover", hover);
      document.removeEventListener("focusin", hover);
      clearTimeout(timer);
    };
  }, [history, accepted]);

  function stop() {
    clearTimeout(timeout.current);
    waiting.current = false;
    worker.current?.terminate();
    worker.current = null;
    setProgress(null);
    setPhase("");
  }
  function fail() {
    const pending = waiting.current;
    track("guide_step", pending ? "inference_failed" : "preload_failed");
    stop();
    setPhase("Needle is unavailable. Choose a profile or try again.");
    if (pending) setLoading(false);
  }
  function start() {
    if (worker.current) return worker.current;
    try {
      const started = performance.now();
      track("guide_step", "preload");
      const w = new Worker("/guide-worker.js");
      worker.current = w;
      setPhase("Preparing Needle 3…");
      const watch = () => {
        clearTimeout(timeout.current);
        timeout.current = window.setTimeout(fail, 60000);
      };
      watch();
      w.onerror = () => {
        if (worker.current === w) fail();
      };
      w.onmessage = ({ data }) => {
        if (worker.current !== w) return;
        clearTimeout(timeout.current);
        if (data.failed) {
          fail();
          return;
        }
        if (data.total) {
          setProgress({ loaded: data.loaded, total: data.total });
          setPhase("Loading Needle 3");
          watch();
          return;
        }
        setProgress(null);
        if (data.phase) {
          if (data.phase === "ready") guideTiming("model_ready", started);
          if (data.phase !== "ready" || waiting.current) watch();
          setPhase(
            data.phase === "ready"
              ? "Needle 3 ready"
              : data.phase === "running"
                ? "Finding a match…"
                : "Starting Needle 3…",
          );
          return;
        }
        if (!waiting.current) return;
        waiting.current = false;
        setPhase("Needle 3 ready");
        const i = routes.findIndex((r) => r.name === data.name);
        guideTiming("inference", performance.now() - data.ms);
        if (i < 0) {
          track("guide_step", "no_match");
          setLoading(false);
          setMessage(
            "No clear match. Choose a profile or rephrase your search.",
          );
          return;
        }
        arrange(i, "needle");
      };
      w.postMessage({ preload: true });
      return w;
    } catch {
      fail();
    }
  }
  function arrange(i: number, source = "button") {
    const begin = performance.now();
    track("guide_layout", routes[i].name, source);
    requestAnimationFrame(() =>
      requestAnimationFrame(() => guideTiming("layout", begin)),
    );
    setMessage("");
    setLoading(true);
    setTarget(i);
    apply({
      layout: i,
      focus: source === "button" ? -1 : focus.current,
      project:
        source !== "button" && requestedProject.current >= 0
          ? requestedProject.current
          : i === 2
            ? 2
            : 0,
    });
    window.scrollTo({ top: 0, behavior: "instant" });
    clearTimeout(reveal.current);
    reveal.current = window.setTimeout(
      () => {
        dialog.current?.close();
        document.getElementById("main")?.focus({ preventScroll: true });
      },
      matchMedia("(prefers-reduced-motion: reduce)").matches
        ? timing.reducedMs
        : timing.guideMs,
    );
  }
  function ask(q: string) {
    if (!q) return;
    track("guide_step", "search");
    requestedProject.current = projectMatch(q);
    focus.current = repoIndex(q);
    const i = match(q);
    if (i >= 0) {
      arrange(i, "shortcut");
      return;
    }
    if (focus.current >= 0) {
      arrange(1, "repository");
      return;
    }
    const w = start();
    if (!w) return;
    setTarget(-1);
    setLoading(true);
    setMessage("");
    waiting.current = true;
    clearTimeout(timeout.current);
    timeout.current = window.setTimeout(fail, 60000);
    w.postMessage({ query: q, tools });
  }
  function open() {
    dialog.current?.showModal();
    if (sheet.current) sheet.current.scrollTop = 0;
    track("guide_step", accepted ? "reopen" : "agreement");
    if (accepted) start();
  }
  useEffect(() => {
    if (dialog.current?.open) {
      if (sheet.current) sheet.current.scrollTop = 0;
      dialog.current.querySelector("h2")?.focus({ preventScroll: true });
    }
  }, [accepted, loading]);
  const label = layout >= 0 ? routes[layout].label : "Guide";
  return (
    <>
      <button
        className="guide-trigger"
        ref={trigger}
        onClick={open}
        aria-haspopup="dialog"
      >
        <Compass size={19} />
        {layout >= 0 ? "Change view · " + label : "Find your way around"}
        <ArrowRight size={16} />
      </button>
      {past &&
        createPortal(
          <button
            className="guide-trigger guide-float"
            aria-haspopup="dialog"
            onClick={open}
          >
            <Compass size={18} />
            {label}
          </button>,
          document.body,
        )}
      <dialog
        ref={dialog}
        className="guide-dialog"
        aria-labelledby="guide-title"
        onClose={() => {
          clearTimeout(reveal.current);
          track(
            "guide_step",
            waiting.current
              ? "cancel_search"
              : !accepted
                ? "dismiss_agreement"
                : loading
                  ? "view_shown"
                  : "close",
          );
          if (waiting.current) stop();
          setLoading(false);
          setMessage("");
        }}
      >
        {progress && (
          <progress
            className="guide-download"
            aria-label="Needle 3 download"
            max={progress.total}
            value={progress.loaded}
            title={Math.floor((100 * progress.loaded) / progress.total) + "%"}
          />
        )}
        <div className="guide-sheet" ref={sheet}>
          <header>
            <h2 id="guide-title" tabIndex={-1}>
              {!accepted
                ? "End-user agreement"
                : loading
                  ? "Building your view"
                  : "Choose your view"}
              <span>.</span>
            </h2>
            <button
              aria-label="Close guide"
              onClick={() => dialog.current?.close()}
            >
              <X />
            </button>
          </header>
          {!accepted ? (
            <div className="guide-terms">
              <p>
                This guide rearranges projects, experience and links to match
                your choice or search. Your browser remembers this
                acknowledgement. Your view lasts for this tab. Reset restores
                the page without asking again.
              </p>
              <h3>On your device</h3>
              <p>
                Acknowledging loads Needle 3 (about 37 MB on first use). The
                site receives file requests, including your IP address. The
                server fetches public project descriptions from GitHub or
                Firecrawl without sending your search or profile.
              </p>
              <p>
                Your search runs locally. The guide doesn’t send your text or
                selected profile to an AI service. Suggestions may be wrong.
              </p>
              <h3>Site analytics</h3>
              <p>
                Where enabled, Umami records guide steps, layout choices, clicks
                and timing ranges. Vercel Speed Insights measures page
                performance. Search text and your local activity history stay
                out of these reports.
              </p>
              <h3>Optional activity</h3>
              <p>
                With your permission, this tab remembers referral categories,
                link clicks, project hover or focus and expanded roles to
                suggest a view. Reset clears that activity. Your browser may
                keep the model cached.
              </p>
              <label>
                <input
                  type="checkbox"
                  checked={personalise}
                  onChange={(e) => setPersonalise(e.target.checked)}
                />{" "}
                Personalise this tab using activity and referrals
              </label>
              <button className="guide-accept" onClick={acknowledge}>
                I acknowledge <ArrowRight size={18} />
              </button>
            </div>
          ) : loading ? (
            <div className="guide-loading">
              <div className="guide-art" aria-hidden="true">
                <svg viewBox="-3 -3 197 207">
                  {pandaPaths.map((path) => (
                    <path
                      key={path.name}
                      d={path.d}
                      stroke="currentColor"
                      strokeWidth={3}
                      fill={path.eye ? "currentColor" : "none"}
                    />
                  ))}
                </svg>
              </div>
              <div role="status">
                {target >= 0
                  ? "Bringing " +
                    [
                      "experience",
                      "technical projects",
                      "client outcomes",
                      "writing",
                    ][target] +
                    " forward…"
                  : phase}
              </div>
            </div>
          ) : (
            <>
              <div className="guide-topics">
                {routes.map((r, i) => {
                  const Icon = [BriefcaseBusiness, CodeXml, Building2, Compass][
                    i
                  ];
                  return (
                    <button
                      key={r.name}
                      aria-pressed={i === layout}
                      onClick={() => arrange(i)}
                    >
                      <Icon size={22} />
                      <span>
                        {
                          [
                            "Recruiter",
                            "Engineering manager",
                            "Business owner",
                            "Just exploring",
                          ][i]
                        }
                        {history && index === i ? " · Suggested" : ""}
                        <small>
                          {
                            [
                              "Roles and résumé",
                              "Architecture and code",
                              "Case studies and results",
                              "Writing and interests",
                            ][i]
                          }
                        </small>
                      </span>
                      <ArrowRight size={18} />
                    </button>
                  );
                })}
              </div>
              <form
                onSubmit={(e) => {
                  e.preventDefault();
                  ask(
                    String(new FormData(e.currentTarget).get("query")).trim(),
                  );
                }}
              >
                <input
                  name="query"
                  aria-label="What are you looking for?"
                  placeholder="What are you looking for?"
                  autoComplete="off"
                  maxLength={240}
                  required
                />
                <button>Find</button>
              </form>
              <small role="status">{message || phase}</small>
              <footer>
                <button
                  className="guide-reset"
                  onClick={() => {
                    track(
                      "guide_step",
                      history ? "suggestions_off" : "suggestions_on",
                    );
                    toggleSuggestions(!history);
                  }}
                >
                  {history
                    ? "Turn off suggestions"
                    : "Use activity in this tab"}
                </button>

                {history && (
                  <details>
                    <summary>How this works</summary>
                    <p>
                      Only this tab stores referral categories, link clicks,
                      project interest and expanded experience. Reset guide
                      clears them.
                    </p>
                    {routes.map((r, i) => (
                      <div className="guide-score" key={r.name}>
                        {r.label}
                        <meter
                          min={0}
                          max={Math.max(5, ...points)}
                          value={points[i]}
                        />
                        {points[i]}
                      </div>
                    ))}
                    <p>{history.join(" · ") || "No signals yet"}</p>
                  </details>
                )}
                <button
                  className="guide-reset"
                  onClick={() => {
                    track("guide_step", "reset");
                    stop();
                    save(null);
                    apply(original);
                    setPersonalise(false);
                    dialog.current?.close();
                    setMessage("");
                    dialog.current?.querySelector("form")?.reset();
                  }}
                >
                  Reset guide
                </button>
              </footer>
            </>
          )}
        </div>
      </dialog>
    </>
  );
}
