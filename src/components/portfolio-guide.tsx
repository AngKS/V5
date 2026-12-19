"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  lazy,
  memo,
  Suspense,
  useEffect,
  useMemo,
  useRef,
  useState,
  useTransition,
} from "react";
import { setBreachMode, useBreachMode } from "@/lib/breach-mode";
import "@fontsource-variable/oxanium";
import { PanelLoader } from "./panel-loader";
import { Icon } from "./icon";
import { AgreementArt, Contents, CoverArt, LeadStory } from "./story-cover";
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
  Sun,
  X,
} from "lucide-react";
import { pandaPaths } from "@/content/panda";
import { profile } from "@/content/profile";
import { routes } from "@/lib/guide";
import { createSurface, profiles } from "@/lib/playground";
import {
  localSurface,
  routeQuestion,
  RoutingSession,
  failureLabels,
  type Failure,
} from "@/lib/needle-routing";
import { checkRouting } from "@/lib/check-routing";
import { readPromptUsage, type PromptUsage } from "@/lib/prompt-usage";
import {
  original,
  restoreView,
  selectProject,
  type View,
} from "@/lib/view-plan";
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

import type { Puzzle } from "./use-puzzle";
import { planShuffle } from "@/lib/shuffle";

import "./portfolio-guide.css";

// Keep OpenUI and the panel components out of the initial navigation.
const loadPanels = () => import("./page-renderer");
const PageRenderer = memo(lazy(loadPanels));
const Story = memo(LeadStory);
const StoryContents = memo(Contents);

// v1 promised local-only search. Ask once about the new optional network path.
const consentKey = "portfolio.playground.ack.v2";
const viewKey = "portfolio.playground.view.v2";
const usageKey = "portfolio.playground.usage.v1";
const failureKey = "portfolio.playground.failures.v1";
const promptUsageKey = "portfolio.playground.promptTokens.v1";
const labels: Record<RoutingEvent, string> = {
  needle_decision: "Needle decisions",
  llm_handoff: "Handoff attempts",
  local_layout: "Local layout matches",
  layout_cache_hit: "Reused answers",
  llm_skipped: "Local fallbacks",
  llm_success: "Completed handoffs",
  llm_failed: "Failed handoffs",
  needle_unavailable: "Needle unavailable",
};
const quickReads = [
  ["Field notes", "Show field notes"],
  ["GitHub activity", "How active is Kah Shin on GitHub?"],
  ["Live demos", "Show live demos and READMEs"],
  ["Leadership", "What does the résumé say about leadership?"],
] as const;

function Panda({
  onClick,
  disabled,
  shuffling,
}: {
  onClick: () => void;
  disabled: boolean;
  shuffling: boolean;
}) {
  const [tip, showTip] = useState(false);
  useEffect(() => {
    if (!tip) return;
    function escape(event: KeyboardEvent) {
      if (event.key === "Escape") showTip(false);
    }
    document.addEventListener("keydown", escape, true);
    return () => document.removeEventListener("keydown", escape, true);
  }, [tip]);
  return (
    <Button
      className="panda-shuffle"
      type="button"
      variant="ghost"
      size="icon"
      aria-label="Surprise Me!"
      disabled={disabled}
      aria-disabled={shuffling || disabled}
      aria-busy={shuffling}
      onPointerEnter={(event) =>
        showTip(!shuffling && event.pointerType !== "touch")
      }
      onPointerLeave={() => showTip(false)}
      onFocus={(event) =>
        showTip(!shuffling && event.currentTarget.matches(":focus-visible"))
      }
      onBlur={() => showTip(false)}
      onClick={() => {
        showTip(false);
        if (!shuffling) onClick();
      }}
    >
      <svg viewBox="-3 -3 197 207" aria-hidden="true">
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
      {tip && !shuffling && !disabled && (
        <span role="tooltip">Surprise Me!</span>
      )}
    </Button>
  );
}

export function PortfolioGuide({
  preview,
  remoteEnabled = false,
  work,
  writing,
}: Sections & { preview?: boolean; remoteEnabled?: boolean }) {
  const router = useRouter();
  const breached = useBreachMode();
  const [arranging, startLayout] = useTransition();
  const sections = useMemo(() => ({ work, writing }), [work, writing]);
  const [routing] = useState(() => new RoutingSession(remoteEnabled));
  const [promptTokens, setPromptTokens] = useState<PromptUsage>();
  const [failureCounts, setFailureCounts] = useState<
    Partial<Record<Failure, number>>
  >({});
  const input = useRef<HTMLInputElement>(null);
  const [leadQuestion, setLeadQuestion] = useState("");
  const [accepted, accept] = useState<boolean | null>(null);
  const [personalise, setPersonalise] = useState(false);
  const [view, setView] = useState<View>(original);
  const [intentId, setIntentId] = useState(0);
  const [reply, setReply] = useState("");
  const [notice, setNotice] = useState("");
  const [question, setQuestion] = useState("");
  const [busy, setBusy] = useState("");
  const [puzzle, setPuzzle] = useState<Puzzle | null>(null);
  const locked = !!busy || !!puzzle || arranging;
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
  // A keystroke or model download tick must not invalidate every A2UI panel.
  const layoutContext = useMemo(
    () => ({
      ...view,
      intentId,
      pick: (project: number) => save(selectProject(view, project)),
    }),
    [view, intentId],
  );
  useEffect(() => {
    if (accepted) void loadPanels().catch(() => {});
  }, [accepted]);
  const layoutStart = useRef<number | null>(null);
  useEffect(() => {
    const start = layoutStart.current;
    if (start === null) return;
    layoutStart.current = null;
    const frame = requestAnimationFrame(() => guideTiming("layout", start));
    return () => cancelAnimationFrame(frame);
  }, [view]);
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
      setPromptTokens(readPromptUsage(sessionStorage.getItem(promptUsageKey)));
      const stored = JSON.parse(sessionStorage.getItem(failureKey) ?? "{}");
      const reasons: Partial<Record<Failure, number>> = {};
      for (const key of Object.keys(failureLabels) as Failure[]) {
        const value = stored?.[key];
        if (Number.isSafeInteger(value) && value > 0) reasons[key] = value;
      }
      setFailureCounts(reasons);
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

  function count(event: RoutingEvent, reason?: Failure) {
    const next = {
      ...counter.current,
      [event]: (counter.current[event] ?? 0) + 1,
    };
    counter.current = next;
    setCounts(next);
    const failures = reason
      ? { ...failureCounts, [reason]: (failureCounts[reason] ?? 0) + 1 }
      : undefined;
    if (failures) setFailureCounts(failures);
    try {
      sessionStorage.setItem(usageKey, JSON.stringify(next));
      if (failures)
        sessionStorage.setItem(failureKey, JSON.stringify(failures));
    } catch {}
    track(event, reason);
    if (event === "llm_handoff") setBusy("Waiting for Anthropic…");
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
    prompt = "",
  ) {
    layoutStart.current = performance.now();
    // A shuffle changes the reading order, not the visitor's work inside each panel.
    if (source !== "surprise") setIntentId((value) => value + 1);
    setLeadQuestion(prompt);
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
  }
  function choose(i: number) {
    routing.cache.clear();
    setModal(null);
    startLayout(() =>
      show(
        localSurface({ layout: i, project: i === 2 ? 2 : 0, focus: -1 }),
        "button",
      ),
    );
  }
  function surprise() {
    if (!accepted || job.current || locked) return;
    const plan = planShuffle(view, window.innerWidth, window.innerHeight);
    const result = localSurface(plan.next);
    const complete = () => {
      setPuzzle(null);
      show(result, "surprise");
    };
    if (
      window.matchMedia("(prefers-reduced-motion: reduce)").matches ||
      !Element.prototype.animate
    ) {
      startLayout(complete);
      return;
    }
    setNotice("");
    startLayout(() => {
      if (layout < 0) setView(plan.start);
      setPuzzle({ ...plan, complete });
    });
    window.scrollTo({ top: 0, behavior: "instant" });
  }
  function reset() {
    routing.cache.clear();
    save(original);
    setLeadQuestion("");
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
          setDiagnostic("Needle passed the test. Checking Anthropic…"),
        ),
      );
    } catch {
      if (!controller.signal.aborted)
        setDiagnostic("The routing test stopped.");
    } finally {
      job.current = null;
      setBusy("");
    }
  }
  async function ask() {
    const q = question.trim();
    if (!q || !accepted || job.current || locked) return;
    const controller = new AbortController();
    job.current = controller;
    setQuestion("");
    setNotice("");
    setBusy(progress ? "Loading Needle…" : "Checking Needle…");
    track("guide_step", "search");
    let source = "needle";
    try {
      const result = await routeQuestion(
        q,
        view,
        controller.signal,
        infer,
        (event, reason) => {
          count(event, reason);
          if (event === "layout_cache_hit") source = "cache";
          if (event === "local_layout") source = "local_layout";
          if (event === "llm_handoff") source = "anthropic";
          if (
            event === "needle_unavailable" ||
            event === "llm_failed" ||
            event === "llm_skipped"
          )
            source = "local_fallback";
        },
        fetch,
        routing,
        answerLocally,
      );
      if (controller.signal.aborted) return;
      if (result.promptUsage) {
        const next = {
          read: (promptTokens?.read ?? 0) + result.promptUsage.read,
          write: (promptTokens?.write ?? 0) + result.promptUsage.write,
        };
        setPromptTokens(next);
        try {
          sessionStorage.setItem(promptUsageKey, JSON.stringify(next));
        } catch {}
      }
      startLayout(() => show(result, source, q));
    } catch {
      if (!controller.signal.aborted) {
        setNotice("The view didn't update. Try again.");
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
            disabled={!accepted || locked}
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
    <GuideLayout.Provider value={layoutContext}>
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
              <StoryContents view={view} disabled={!!puzzle || arranging} />
            )}
            <a
              href="#main"
              className="wordmark"
              aria-label="Kah Shin Ang, top of page"
            >
              ANGKS
              <span>
                <Icon name="starburst" />
              </span>
            </a>
            {layout >= 0 && (
              <>
                <Button
                  className="profile-switch"
                  variant="ghost"
                  onClick={() => setModal("profiles")}
                  disabled={locked}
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
                  disabled={locked}
                >
                  <RotateCcw />
                </Button>
              </>
            )}
            {breached && (
              <Button
                variant="ghost"
                size="icon"
                className="restore-theme"
                title="Exit breach mode"
                aria-label="Exit breach mode"
                disabled={locked}
                onClick={() => {
                  setBreachMode(false);
                  track("interface_action", "restore", "appearance");
                }}
              >
                <Sun />
              </Button>
            )}
            <Button
              variant="ghost"
              size="icon"
              onClick={() => setModal("usage")}
              disabled={!accepted || !!puzzle || arranging}
              className="usage-trigger"
              aria-label="Model usage"
              title="Model usage"
              aria-haspopup="dialog"
            >
              <ChartNoAxesColumn />
              <span className="usage-label">Model usage</span>
            </Button>
            {!modal && download}
          </header>
          {layout < 0 ? (
            <section className="play-start">
              <div className="front-page">
                <CoverArt />
                <div className="front-choices">
                  <h1>
                    What brings <br />
                    you <em>here?</em>
                  </h1>
                  {choices}
                </div>
                <div
                  className="quick-reads"
                  role="group"
                  aria-label="Sample questions"
                >
                  <strong>Ask about</strong>
                  {quickReads.map(([label, prompt]) => (
                    <button
                      key={label}
                      type="button"
                      disabled={!accepted || locked}
                      title={prompt}
                      onClick={() => {
                        setQuestion(prompt);
                        input.current?.focus();
                      }}
                      {...analyticsAttributes(
                        "guide_action",
                        label.toLowerCase().replaceAll(" ", "_"),
                        "sample",
                      )}
                    >
                      {label}
                      <ArrowUpRight size={16} />
                    </button>
                  ))}
                </div>
              </div>
            </section>
          ) : (
            <div className="play-surface" inert={!!puzzle} aria-busy={!!puzzle}>
              <Story view={view} reply={reply} question={leadQuestion} />
              <InsightData.Provider value={insights}>
                <Suspense fallback={<PanelLoader />}>
                  <PageRenderer sections={sections} puzzle={puzzle} />
                </Suspense>
              </InsightData.Provider>
              <div className="play-contact" id="contact">
                <a
                  href={profile.resume}
                  {...analyticsAttributes(
                    "resume_clicked",
                    "pdf",
                    "playground",
                  )}
                >
                  Résumé <ArrowUpRight />
                </a>
                <a href={"mailto:" + profile.email}>
                  Contact me <ArrowUpRight />
                </a>
              </div>
            </div>
          )}
          <div className="play-dock">
            <div className="play-status" role="status">
              {busy || (arranging ? "Updating layout…" : notice)}
            </div>
            <form
              className="play-composer"
              onSubmit={(e) => {
                e.preventDefault();
                void ask();
              }}
            >
              <Panda
                onClick={surprise}
                disabled={!accepted || !!busy}
                shuffling={!!puzzle || arranging}
              />
              <input
                ref={input}
                name="query"
                aria-label="Ask about Kah Shin"
                autoComplete="off"
                disabled={!accepted}
                placeholder={
                  layout < 0 ? "Ask about Kah Shin's work…" : "Ask a follow-up…"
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
                disabled={!question.trim() || locked || !accepted}
              >
                <Send />
              </Button>
            </form>
          </div>
          <dialog
            className="guide-dialog"
            data-mode={modal}
            ref={dialog}
            aria-labelledby="guide-title"
            onCancel={(e) => {
              e.preventDefault();
              dismiss();
            }}
          >
            {modal && download}
            {modal === "terms" && <AgreementArt />}
            <div className="guide-sheet" key={modal}>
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
                    Choose a profile or ask a question. The playground
                    rearranges the page to show relevant work. AI answers may
                    contain errors.
                  </p>
                  <h3>How the playground answers questions</h3>
                  <p>
                    After you select "I acknowledge", your browser downloads
                    Needle 3, a 37 MB model. It also downloads a 2.2 MB search
                    model and a public index. Your browser applies profiles and
                    runs Needle on new questions.
                  </p>
                  <p>
                    {remoteEnabled
                      ? "If Needle is unsure, the site sends Anthropic your question and the current view. The site marks only shared portfolio facts and instructions for prompt caching. Leave out sensitive details."
                      : "This preview keeps questions on your device."}{" "}
                    The site never sends your questions to GitHub or Firecrawl.
                  </p>
                  <h3>Storage and analytics</h3>
                  <p>
                    Your browser remembers this agreement. This tab stores your
                    layout and usage counts. It can reuse answers in memory for
                    five minutes. If analytics are on, Umami records actions and
                    routing decisions. Vercel measures page performance when
                    enabled. Neither service records message text.
                  </p>
                  <label>
                    <input
                      type="checkbox"
                      checked={personalise}
                      onChange={(e) => setPersonalise(e.target.checked)}
                    />
                    Suggest a profile based on the referring site, my clicks and
                    the projects I view in this tab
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
                  <p>Questions I typed in this tab</p>
                  <UsageChart counts={counts} />
                  <dl>
                    {routingEvents.map((event) => (
                      <div key={event}>
                        <dt>{labels[event]}</dt>
                        <dd data-count={event}>{counts[event] ?? 0}</dd>
                      </div>
                    ))}
                  </dl>
                  {promptTokens && (
                    <details className="usage-details">
                      <summary>Anthropic prompt cache</summary>
                      <dl>
                        <div>
                          <dt>Tokens read</dt>
                          <dd>{promptTokens.read.toLocaleString("en-US")}</dd>
                        </div>
                        <div>
                          <dt>Tokens written</dt>
                          <dd>{promptTokens.write.toLocaleString("en-US")}</dd>
                        </div>
                      </dl>
                    </details>
                  )}
                  {Object.keys(failureCounts).length > 0 && (
                    <details className="usage-details">
                      <summary>Handoff failures</summary>
                      {Object.entries(failureCounts).map(([key, n]) => (
                        <p key={key}>
                          {failureLabels[key as Failure]} · {n}
                        </p>
                      ))}
                    </details>
                  )}
                  <small>
                    {remoteEnabled
                      ? "Each handoff attempt counts one request to the server. A completed handoff means Anthropic returned a valid answer."
                      : "This preview answers questions on your device. The server has Anthropic handoffs turned off."}{" "}
                    The playground skips both models when it reuses an answer.
                  </small>
                  {preview && remoteEnabled && (
                    <div className="routing-check">
                      <Button type="button" onClick={verify} disabled={!!busy}>
                        Test routing
                      </Button>
                      <p role="status">
                        {diagnostic ||
                          "This test sends two questions, including one to Anthropic. It leaves your counts unchanged."}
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
