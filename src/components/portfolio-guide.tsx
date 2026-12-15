"use client";
import { useEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { Compass, X, ArrowRight } from "lucide-react";
import {
  match,
  referral,
  routes,
  score,
  signals,
  tools,
  type Signal,
} from "@/lib/guide";
import "./portfolio-guide.css";

const key = "portfolio.guide.v1";
export function PortfolioGuide() {
  const dialog = useRef<HTMLDialogElement>(null);
  const trigger = useRef<HTMLButtonElement>(null);
  const worker = useRef<Worker | null>(null);
  const timeout = useRef<number>(0);
  const [past, setPast] = useState(false);
  const [history, setHistory] = useState<Signal[] | null>(null);
  const [selection, select] = useState(-1);
  const [message, setMessage] = useState("");
  const [progress, setProgress] = useState<{
    loaded: number;
    total: number;
  } | null>(null);
  const [busy, setBusy] = useState(false);
  const { points, index } = score(history ?? []);
  const active = selection >= 0 ? selection : index;
  const route = routes[active];
  function save(next: Signal[] | null) {
    setHistory(next);
    try {
      if (next) sessionStorage.setItem(key, JSON.stringify(next));
      else sessionStorage.removeItem(key);
    } catch {}
  }
  useEffect(() => {
    try {
      const data = JSON.parse(sessionStorage.getItem(key) ?? "null");
      if (Array.isArray(data))
        setHistory(
          data.filter(
            (s) => typeof s === "string" && Object.hasOwn(signals, s),
          ),
        );
    } catch {}
    const update = () =>
      setPast((trigger.current?.getBoundingClientRect().bottom ?? 0) < 0);
    update();
    window.addEventListener("scroll", update, { passive: true });
    return () => {
      window.removeEventListener("scroll", update);
      worker.current?.terminate();
      clearTimeout(timeout.current);
    };
  }, []);
  useEffect(() => {
    if (!history) return;
    const record = (s: Signal) => {
      if (!history.includes(s)) {
        save([...history, s]);
        select(-1);
        setMessage("");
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
  }, [history]);
  function stop() {
    clearTimeout(timeout.current);
    worker.current?.terminate();
    worker.current = null;
    setProgress(null);
    setBusy(false);
  }
  function choose(i: number) {
    stop();
    select(i);
    setMessage("");
  }
  function ask(query: string) {
    if (!query || busy) return;
    const shortcut = match(query);
    if (shortcut >= 0) {
      choose(shortcut);
      setMessage("Matched locally.");
      return;
    }
    setBusy(true);
    select(-1);
    setMessage("Preparing Needle 3…");
    const fail = () => {
      stop();
      setMessage("Needle couldn’t load. Choose a topic above.");
    };
    try {
      const w = (worker.current ??= new Worker("/guide-worker.js"));
      timeout.current = window.setTimeout(fail, 60000);
      w.onerror = fail;
      w.onmessage = ({ data }) => {
        if (worker.current !== w) return;
        clearTimeout(timeout.current);
        if (data.total || data.phase) {
          // Limit stalled requests without cutting off active slow downloads.
          timeout.current = window.setTimeout(fail, 60000);
          setProgress(
            data.total ? { loaded: data.loaded, total: data.total } : null,
          );
          setMessage(
            data.total
              ? "Loading Needle 3…"
              : data.phase === "initializing"
                ? "Starting Needle 3…"
                : "Running Needle 3…",
          );
          return;
        }
        if (data.failed) {
          fail();
          return;
        }
        setProgress(null);
        setBusy(false);
        const i = routes.findIndex((r) => r.name === data.name);
        select(i);
        setMessage(
          i < 0
            ? "No clear match. Choose a topic above."
            : "Needle 3 · " + data.ms + " ms inference",
        );
      };
      w.postMessage({ query, tools });
    } catch {
      fail();
    }
  }
  function open() {
    dialog.current?.showModal();
  }
  const label = route?.label ?? "Guide";
  return (
    <>
      <button
        className="guide-trigger"
        ref={trigger}
        onClick={open}
        aria-haspopup="dialog"
      >
        <Compass size={19} />
        {route ? "Guide · " + label : "Find your way around"}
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
          stop();
          if (busy) setMessage("");
        }}
      >
        <header>
          <h2 id="guide-title">
            Portfolio guide<span>.</span>
          </h2>
          <button
            aria-label="Close guide"
            onClick={() => dialog.current?.close()}
          >
            <X />
          </button>
        </header>
        <div className="guide-topics">
          {routes.map((r, i) => (
            <button
              key={r.name}
              aria-pressed={i === active}
              onClick={() => choose(i)}
            >
              {r.label}
            </button>
          ))}
        </div>
        <form
          onSubmit={(e) => {
            e.preventDefault();
            ask(String(new FormData(e.currentTarget).get("query")).trim());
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
          <button disabled={busy}>{busy ? "Finding…" : "Find"}</button>
        </form>
        <small>
          Open-ended requests use Needle 3 on this device (37 MB first
          download).
        </small>
        {progress && (
          <div className="guide-download">
            <div>
              <span>
                {(progress.loaded / 1e6).toFixed(1)} /{" "}
                {(progress.total / 1e6).toFixed(1)} MB
              </span>
              <strong>
                {Math.floor((100 * progress.loaded) / progress.total)}%
              </strong>
            </div>
            <progress
              aria-label="Needle 3 download"
              max={progress.total}
              value={progress.loaded}
            />
          </div>
        )}
        <div role="status">
          {message && <small>{message}</small>}
          {route && (
            <section className="guide-result">
              <h3>{route.title}</h3>
              <p>{route.copy}</p>
              <div>
                {route.links.map(([text, href]) => (
                  <a
                    key={href}
                    href={href}
                    onClick={() => {
                      if (href === "#portfolio")
                        window.dispatchEvent(
                          new CustomEvent("guide-project", {
                            detail: active === 2 ? "mocha-docs" : "lychee-ai",
                          }),
                        );
                      dialog.current?.close();
                    }}
                  >
                    {text} <ArrowRight size={15} />
                  </a>
                ))}
              </div>
            </section>
          )}
        </div>
        <footer>
          <label>
            <input
              type="checkbox"
              checked={history !== null}
              onChange={(e) => {
                const source = referral(document.referrer);
                save(e.target.checked ? (source ? [source] : []) : null);
                choose(-1);
              }}
            />{" "}
            Personalise this tab using activity and referrals
          </label>
          {history && (
            <details>
              <summary>How this works</summary>
              <p>
                Only this tab stores referral categories, link clicks, project
                interest and expanded experience. Turning this off clears them.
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
              save(history ? [] : null);
              choose(-1);
              dialog.current?.querySelector("form")?.reset();
            }}
          >
            Reset guide
          </button>
        </footer>
      </dialog>
    </>
  );
}
