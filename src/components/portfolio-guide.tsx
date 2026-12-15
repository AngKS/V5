"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { motion, useReducedMotion } from "motion/react";
import {
  ArrowLeft,
  ArrowRight,
  ArrowUpRight,
  BriefcaseBusiness,
  Building2,
  ChartNoAxesColumn,
  ChevronDown,
  CodeXml,
  Compass,
  RotateCcw,
  Send,
  X,
} from "lucide-react";
import { pandaPaths } from "@/content/panda";
import { profile } from "@/content/profile";
import { routes } from "@/lib/guide";
import { createSurface, profiles } from "@/lib/playground";
import { localSurface, routeQuestion } from "@/lib/needle-routing";
import { checkRouting } from "@/lib/check-routing";
import { blocks, original, restoreView, type View } from "@/lib/view-plan";
import {
  trackPortfolioEvent as track,
  guideTiming,
  routingEvents,
  type RoutingEvent,
  analyticsAttributes,
} from "@/lib/portfolio-analytics";
import { Button } from "./ui/button";
import { GuideLayout, type Sections } from "./guide-layout";
import { PreviewProvider } from "./live-preview";
import { useNeedle } from "./use-needle";
import { answerLocally, InsightData, useInsights } from "./use-insights";
import { UsageChart } from "./portfolio-metrics";
import { useSuggestions } from "./use-suggestions";
import PageRenderer from "./page-renderer";
import { timing } from "./motion";
import "./portfolio-guide.css";

// v1 promised local-only search. Ask once about the new optional network path.
const consentKey = "portfolio.playground.ack.v2";
const viewKey = "portfolio.playground.view.v2";
const usageKey = "portfolio.playground.usage.v1";
const labels: Record<RoutingEvent, string> = {
  needle_decision: "Needle decisions",
  llm_handoff: "Anthropic handoffs",
  llm_success: "Completed handoffs",
  llm_failed: "Failed handoffs",
  needle_unavailable: "Needle unavailable",
};
const links = {
  Sources: ["Sources", "sources"],
  Contributions: ["Contributions", "contributions"],
  Recent: ["Recent activity", "recent"],
  Languages: ["Repositories", "languages"],
  Metrics: ["Key figures", "metrics"],
  Career: ["Experience", "experience"],
  Work: ["Selected work", "portfolio"],
  Writing: ["Writing", "writing"],
  Bio: ["About", "about"],
  Evidence: ["Results", "results"],
  Repos: ["GitHub projects", "projects"],
};
function Panda() {
  return (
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
  );
}

export function PortfolioGuide({
  preview,
  ...sections
}: Sections & { preview?: boolean }) {
  const router = useRouter();
  const reduced = useReducedMotion();
  const [accepted, accept] = useState<boolean | null>(null);
  const [personalise, setPersonalise] = useState(false);
  const [view, setView] = useState<View>(original);
  const [reply, setReply] = useState("");
  const [notice, setNotice] = useState("");
  const [question, setQuestion] = useState("");
  const [busy, setBusy] = useState("");
  const [diagnostic, setDiagnostic] = useState("");
  const dialog = useRef<HTMLDialogElement>(null);
  const [modal, setModal] = useState<"terms" | "profiles" | "usage" | null>(
    null,
  );
  const [counts, setCounts] = useState<Partial<Record<RoutingEvent, number>>>(
    {},
  );
  const counter = useRef<Partial<Record<RoutingEvent, number>>>({});
  const job = useRef<AbortController | null>(null);
  const { infer, progress } = useNeedle(!!accepted);
  const insights = useInsights(!!accepted);
  const { suggested, enabled, toggleSuggestions } = useSuggestions(!!accepted);
  const { layout } = view;
  useEffect(() => {
    let agreed = false;
    try {
      agreed = localStorage.getItem(consentKey) === "yes";
    } catch {}
    accept(agreed);
    if (!agreed) {
      setModal("terms");
      track("guide_step", "agreement");
    } else {
      try {
        const saved = restoreView(sessionStorage.getItem(viewKey));
        if (saved.layout >= 0) {
          setView(saved);
          setReply(localSurface(saved).answer);
        }
      } catch {}
    }
    try {
      const totals = JSON.parse(sessionStorage.getItem(usageKey) ?? "{}");
      for (const key of routingEvents)
        if (Number.isSafeInteger(totals?.[key]) && totals[key] >= 0)
          counter.current[key] = totals[key];
      setCounts({ ...counter.current });
    } catch {}
    return () => job.current?.abort();
  }, []);
  useEffect(() => {
    const panel = dialog.current;
    if (!panel) return;
    if (!modal) {
      panel.close();
      return;
    }
    if (!panel.open) panel.showModal();
    panel.querySelector("h2")?.focus({ preventScroll: true });
  }, [modal]);

  function count(event: RoutingEvent) {
    const next = {
      ...counter.current,
      [event]: (counter.current[event] ?? 0) + 1,
    };
    counter.current = next;
    setCounts(next);
    try {
      sessionStorage.setItem(usageKey, JSON.stringify(next));
    } catch {}
    track(event);
    if (event === "llm_handoff") setBusy("Asking Claude…");
  }
  function acknowledge() {
    try {
      localStorage.setItem(consentKey, "yes");
    } catch {}
    accept(true);
    toggleSuggestions(personalise);
    track("guide_step", "acknowledge");
    track("guide_step", personalise ? "suggestions_on" : "suggestions_off");
    setModal(null);
  }
  function dismiss() {
    if (modal === "terms") router.replace("/");
    else setModal(null);
  }
  function save(next: View) {
    setView(next);
    try {
      if (next.layout < 0) sessionStorage.removeItem(viewKey);
      else sessionStorage.setItem(viewKey, JSON.stringify(next));
    } catch {}
  }
  function show(
    result: { view: View; answer: string; notice?: string },
    source: string,
  ) {
    const start = performance.now();
    setReply(result.answer);
    setNotice(result.notice ?? "");
    // A visitor-picked role persists while the next intent moves sections.
    const next: View =
      source === "button"
        ? { ...result.view, pinned: true }
        : view.pinned
          ? { ...result.view, layout: view.layout, pinned: true }
          : result.view;
    save(next);
    track("guide_layout", routes[next.layout].name, source);
    window.scrollTo({ top: 0, behavior: "instant" });
    requestAnimationFrame(() =>
      requestAnimationFrame(() => guideTiming("layout", start)),
    );
  }
  function choose(i: number) {
    setModal(null);
    show(
      localSurface({ layout: i, project: i === 2 ? 2 : 0, focus: -1 }),
      "button",
    );
  }
  function reset() {
    save(original);
    setReply("");
    setQuestion("");
    setNotice("");
    toggleSuggestions(false);
    setPersonalise(false);
    track("guide_step", "reset");
    window.scrollTo({ top: 0, behavior: "instant" });
  }
  async function verify() {
    if (!preview || job.current) return;
    const controller = new AbortController();
    job.current = controller;
    setBusy("Checking routing…");
    setDiagnostic("Checking Needle…");
    try {
      setDiagnostic(
        await checkRouting(infer, controller.signal, () =>
          setDiagnostic("Needle passed. Checking Anthropic…"),
        ),
      );
    } catch {
      if (!controller.signal.aborted)
        setDiagnostic("Routing test interrupted.");
    } finally {
      job.current = null;
      setBusy("");
    }
  }
  async function ask() {
    const q = question.trim();
    if (!q || !accepted || job.current) return;
    const controller = new AbortController();
    job.current = controller;
    setQuestion("");
    setNotice("");
    setBusy(progress ? "Loading Needle…" : "Asking Needle…");
    track("guide_step", "search");
    let source = "needle";
    try {
      const result = await routeQuestion(
        q,
        view,
        controller.signal,
        infer,
        (event) => {
          count(event);
          if (event === "llm_handoff") source = "anthropic";
          if (event === "needle_unavailable" || event === "llm_failed")
            source = "local_fallback";
        },
      );
      const resolved =
        source === "anthropic"
          ? result
          : { ...result, ...(await answerLocally(q, result.view)) };
      if (!controller.signal.aborted) show(resolved, source);
    } catch {
      if (!controller.signal.aborted) {
        setNotice("Couldn’t update the view. Please try again.");
        setQuestion(q);
      }
    } finally {
      if (job.current === controller) {
        job.current = null;
        setBusy("");
      }
    }
  }
  const choices = (
    <div className="guide-topics">
      {profiles.map((label, i) => {
        const Icon = [BriefcaseBusiness, CodeXml, Building2, Compass][i];
        return (
          <Button
            key={label}
            aria-pressed={layout === i}
            disabled={!accepted || !!busy}
            onClick={() => choose(i)}
          >
            <Icon />
            <span>
              {label}
              {suggested === i ? " · Suggested" : ""}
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
            <ArrowRight />
          </Button>
        );
      })}
    </div>
  );
  const download = progress && (
    <progress
      className="guide-download"
      aria-label="Needle 3 download"
      value={progress.loaded}
      max={progress.total}
      title={Math.floor((100 * progress.loaded) / progress.total) + "%"}
    />
  );
  return (
    <GuideLayout.Provider
      value={{ ...view, pick: (project) => save({ ...view, project }) }}
    >
      <PreviewProvider view={layout}>
        <main
          className="playground"
          id="main"
          data-layout={routes[layout]?.name}
          data-surface={createSurface.createSurface.surfaceId}
        >
          <header className="play-bar">
            <Button asChild variant="ghost">
              <Link
                href="/"
                {...analyticsAttributes(
                  "navigation_clicked",
                  "home",
                  "playground",
                )}
              >
                <ArrowLeft />
                Back to home
              </Link>
            </Button>
            {layout >= 0 && (
              <>
                <Button
                  className="profile-switch"
                  variant="ghost"
                  onClick={() => setModal("profiles")}
                  disabled={!!busy}
                  aria-haspopup="dialog"
                >
                  {routes[layout].label}
                  <ChevronDown />
                </Button>
                <Button
                  variant="ghost"
                  size="icon"
                  onClick={reset}
                  aria-label="Reset view"
                  title="Reset view"
                  disabled={!!busy}
                >
                  <RotateCcw />
                </Button>
              </>
            )}
            <Button
              variant="ghost"
              size="icon"
              onClick={() => setModal("usage")}
              disabled={!accepted}
              aria-label="Model usage"
              title="Model usage"
              aria-haspopup="dialog"
            >
              <ChartNoAxesColumn />
            </Button>
            {!modal && download}
          </header>
          {layout < 0 ? (
            <section className="play-start">
              <div>
                <Panda />
                <h1>
                  What brings you here<span>?</span>
                </h1>
                {choices}
              </div>
            </section>
          ) : (
            <div className="play-surface">
              <div className="play-answer wrap">
                <Panda />
                <div>
                  <motion.h1
                    initial={reduced ? false : { opacity: 0, y: 8 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: timing.switch }}
                    key={reply}
                    aria-live="polite"
                  >
                    {reply}
                  </motion.h1>
                  <nav aria-label="Your view">
                    {blocks(view).map((name) => (
                      <a key={name} href={"#" + links[name][1]}>
                        {links[name][0]}
                      </a>
                    ))}
                    <a href={profile.resume}>
                      Résumé <ArrowUpRight size={14} />
                    </a>
                  </nav>
                </div>
              </div>
              <InsightData.Provider value={insights}>
                <PageRenderer sections={sections} />
              </InsightData.Provider>
              <div className="play-contact wrap" id="contact">
                <a href={"mailto:" + profile.email}>
                  Get in touch <ArrowUpRight />
                </a>
              </div>
            </div>
          )}
          <div className="play-dock">
            <div className="play-status" role="status">
              {busy || notice}
            </div>
            <form
              className="play-composer"
              onSubmit={(e) => {
                e.preventDefault();
                void ask();
              }}
            >
              <input
                name="query"
                aria-label="Ask about Kah Shin"
                autoComplete="off"
                disabled={!accepted}
                placeholder={
                  layout < 0
                    ? "What are you looking for?"
                    : "Ask a follow-up or change the view…"
                }
                maxLength={600}
                value={question}
                onChange={(e) => setQuestion(e.target.value)}
              />
              <Button
                type="submit"
                variant="ghost"
                size="icon"
                aria-label="Send message"
                disabled={!question.trim() || !!busy || !accepted}
              >
                <Send />
              </Button>
            </form>
          </div>
          <dialog
            className="guide-dialog"
            ref={dialog}
            aria-labelledby="guide-title"
            onCancel={(e) => {
              e.preventDefault();
              dismiss();
            }}
          >
            {modal && download}
            <div className="guide-sheet">
              <header>
                <h2 id="guide-title" tabIndex={-1}>
                  {modal === "terms"
                    ? "End-user agreement"
                    : modal === "usage"
                      ? "Model usage"
                      : "Choose your view"}
                  <span>.</span>
                </h2>
                <Button
                  variant="ghost"
                  size="icon"
                  onClick={dismiss}
                  aria-label={
                    modal === "terms" ? "Return home" : "Close dialog"
                  }
                >
                  <X />
                </Button>
              </header>
              {modal === "terms" ? (
                <div className="guide-terms">
                  <p>
                    This playground rearranges Kah Shin’s work, experience and
                    articles around your interests. Choose a profile or ask a
                    question. AI can make mistakes.
                  </p>
                  <h3>How your question is handled</h3>
                  <p>
                    After you acknowledge, your browser loads Needle 3 (about 37
                    MB), a 2.2 MB search model and a public portfolio index.
                    Profile buttons work locally. Needle checks each typed
                    message on your device first.
                  </p>
                  <p>
                    If Needle is unsure, the site sends your question and
                    current view to the server for an answer from Anthropic.
                    Please leave out sensitive details. Project summaries come
                    from GitHub or Firecrawl without your question.
                  </p>
                  <h3>Storage and analytics</h3>
                  <p>
                    This browser remembers your acknowledgement. This tab keeps
                    your layout and model counts. Where enabled, Umami records
                    actions and routing events, and Vercel measures performance.
                    Analytics exclude your messages.
                  </p>
                  <label>
                    <input
                      type="checkbox"
                      checked={personalise}
                      onChange={(e) => setPersonalise(e.target.checked)}
                    />
                    Suggest a profile using referrals, clicks and project
                    interests in this tab
                  </label>
                  <Button className="guide-accept" onClick={acknowledge}>
                    I acknowledge <ArrowRight />
                  </Button>
                </div>
              ) : modal === "profiles" ? (
                <>
                  {choices}
                  <button
                    type="button"
                    className="guide-reset"
                    onClick={() => toggleSuggestions(!enabled)}
                  >
                    {enabled
                      ? "Turn off suggestions"
                      : "Use activity in this tab"}
                  </button>
                </>
              ) : modal === "usage" ? (
                <div className="usage">
                  <p>This tab · typed messages only</p>
                  <UsageChart counts={counts} />
                  <dl>
                    {routingEvents.map((event) => (
                      <div key={event}>
                        <dt>{labels[event]}</dt>
                        <dd data-count={event}>{counts[event] ?? 0}</dd>
                      </div>
                    ))}
                  </dl>
                  <small>
                    Handoffs count requests to the site. Completed handoffs
                    count valid AI responses.
                  </small>
                  {preview && (
                    <div className="routing-check">
                      <Button type="button" onClick={verify} disabled={!!busy}>
                        Test routing
                      </Button>
                      <p role="status">
                        {diagnostic ||
                          "Two sample questions, one live handoff. Excluded from these counts."}
                      </p>
                    </div>
                  )}
                </div>
              ) : null}
            </div>
          </dialog>
        </main>
      </PreviewProvider>
    </GuideLayout.Provider>
  );
}
