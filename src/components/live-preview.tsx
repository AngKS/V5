"use client";

import {
  createContext,
  useContext,
  useEffect,
  useLayoutEffect,
  useRef,
  useState,
  type PointerEvent,
  type ReactNode,
} from "react";
import {
  ArrowUpRight,
  Maximize2,
  Minimize2,
  Monitor,
  Smartphone,
  Play,
  RotateCw,
  X,
} from "lucide-react";
import {
  initialHeight,
  minimumHeight,
  projectWebsite,
  settleSheet,
} from "@/lib/demos";
import {
  analyticsAttributes,
  trackPortfolioEvent,
} from "@/lib/portfolio-analytics";
import "./live-preview.css";

type Website = { repo: string; name: string; url: string };
const Preview = createContext<{
  websites: Record<string, string>;
  show: (site: Website) => void;
}>({ websites: {}, show: () => {} });

export function PreviewProvider({
  children,
  view,
}: {
  children: ReactNode;
  view: number;
}) {
  const [websites, setWebsites] = useState<Record<string, string>>({});
  const [site, setSite] = useState<Website | null>(null);
  useEffect(() => {
    const controller = new AbortController();
    fetch("/api/projects/homepages", { signal: controller.signal })
      .then((res) => (res.ok ? res.json() : {}))
      .then(setWebsites)
      .catch(() => {}); // Missing metadata leaves the ordinary project links intact.
    return () => controller.abort();
  }, []);
  useEffect(() => setSite(null), [view]);
  function show(next: Website) {
    setSite(next);
    trackPortfolioEvent(
      "interface_action",
      "preview_open",
      next.repo.toLowerCase(),
    );
  }
  return (
    <Preview.Provider value={{ websites, show }}>
      {children}
      {site && <PreviewDialog site={site} close={() => setSite(null)} />}
    </Preview.Provider>
  );
}

export function PreviewButton({
  repo,
  name = repo,
  homepage,
}: {
  repo: string;
  name?: string;
  homepage?: string | null;
}) {
  const { websites, show } = useContext(Preview);
  const url = projectWebsite(
    homepage === undefined ? websites[repo] : homepage,
  );
  if (!url) return null;
  return (
    <button
      type="button"
      className="preview-play"
      aria-label={`Preview ${name}`}
      title={`Preview ${name}`}
      aria-haspopup="dialog"
      onClick={() => show({ repo, name, url })}
    >
      <Play size={16} fill="currentColor" aria-hidden />
    </button>
  );
}

function Frame({ site }: { site: Website }) {
  const [state, setState] = useState<"loading" | "slow" | "loaded">("loading");
  useEffect(() => {
    if (state !== "loading") return;
    const timer = setTimeout(() => setState("slow"), 12000);
    return () => clearTimeout(timer);
  }, [state]);
  // Keep arbitrary metadata URLs in an opaque origin. These reviewed external
  // project hosts need their own origin for module loading and storage.
  const origin = new URL(site.url).origin;
  const trusted =
    origin !== location.origin &&
    [
      "https://angks.github.io",
      "https://lychee-ai.netlify.app",
      "https://mindful-beans.netlify.app",
      "https://bed-react-store.netlify.app",
    ].includes(origin);
  return (
    <div className="demo-window">
      {state !== "loaded" && (
        <div className="demo-status" role="status">
          {state === "loading"
            ? "Loading " + site.name + "…"
            : "Taking longer than usual. Try opening the site in a new tab."}
        </div>
      )}
      <iframe
        title={site.name + " preview"}
        src={site.url}
        sandbox={trusted ? "allow-scripts allow-same-origin" : "allow-scripts"}
        referrerPolicy="no-referrer"
        allow="camera 'none'; microphone 'none'; geolocation 'none'; payment 'none'; usb 'none'; bluetooth 'none'"
        onLoad={() => setState("loaded")}
      />
    </div>
  );
}

type Drag = {
  id: number;
  start: number;
  height: number;
  viewport: number;
  y: number;
  time: number;
  velocity: number;
};
function PreviewDialog({ site, close }: { site: Website; close: () => void }) {
  const panel = useRef<HTMLDialogElement>(null);
  const drag = useRef<Drag | null>(null);
  const [dragging, setDragging] = useState(false);
  const [height, setHeight] = useState(initialHeight);
  const [compact, setCompact] = useState(false);
  const [revision, reload] = useState(0);
  const full = height === 100;
  useLayoutEffect(() => {
    const dialog = panel.current!;
    dialog.showModal();
    return () => dialog.close();
  }, []);
  function dismiss(flick = false) {
    trackPortfolioEvent(
      "interface_action",
      flick ? "preview_swipe_close" : "preview_close",
      site.repo.toLowerCase(),
    );
    const dialog = panel.current;
    if (
      flick &&
      dialog &&
      !matchMedia("(prefers-reduced-motion: reduce)").matches
    ) {
      const animation = dialog.animate(
        [{ transform: "translateY(0)" }, { transform: "translateY(100%)" }],
        { duration: 160, easing: "ease-in", fill: "forwards" },
      );
      animation.onfinish = close;
    } else close();
  }
  function start(e: PointerEvent<HTMLDivElement>) {
    if (!e.isPrimary || e.button !== 0 || drag.current) return;
    e.currentTarget.setPointerCapture(e.pointerId);
    drag.current = {
      id: e.pointerId,
      start: e.clientY,
      height,
      viewport: window.innerHeight,
      y: e.clientY,
      time: e.timeStamp,
      velocity: 0,
    };
    setDragging(true);
  }
  function move(e: PointerEvent<HTMLDivElement>, release = false) {
    const d = drag.current;
    if (!d || d.id !== e.pointerId) return;
    const elapsed = e.timeStamp - d.time;
    if (elapsed > 0 && (e.clientY !== d.y || elapsed > 90)) {
      d.velocity = (e.clientY - d.y) / elapsed;
      d.time = e.timeStamp;
      d.y = e.clientY;
    }
    const travel = e.clientY - d.start;
    const next = d.height - (100 * travel) / d.viewport;
    if (!release) {
      setHeight(Math.max(12, Math.min(100, next)));
      return;
    }
    drag.current = null;
    setDragging(false);
    const target = settleSheet(next, travel, d.velocity);
    if (!target) dismiss(true);
    else setHeight(target);
  }
  function cancel() {
    if (!drag.current) return;
    setHeight(drag.current.height);
    drag.current = null;
    setDragging(false);
  }
  const toggleLabel = full ? "Restore preview" : "Expand preview";
  const widthLabel = compact ? "Full width" : "Mobile width";
  const linkLabel = "Open site in a new tab";
  return (
    <dialog
      ref={panel}
      className="demo-panel"
      aria-label={site.name + " preview"}
      style={{ "--sheet-height": height + "dvh" } as React.CSSProperties}
      data-compact={compact}
      data-full={full}
      data-dragging={dragging}
      onCancel={(e) => {
        e.preventDefault();
        dismiss();
      }}
      onClick={(e) => {
        if (e.target === e.currentTarget) dismiss();
      }}
    >
      <div
        className="demo-handle"
        role="slider"
        aria-label="Preview height"
        tabIndex={0}
        aria-orientation="vertical"
        aria-valuemin={minimumHeight}
        aria-valuemax={100}
        aria-valuenow={Math.max(minimumHeight, Math.round(height))}
        aria-valuetext={Math.round(height) + "%"}
        onPointerDown={start}
        onPointerMove={(e) => move(e)}
        onPointerUp={(e) => move(e, true)}
        onLostPointerCapture={cancel}
        onKeyDown={(e) => {
          const next: Record<string, number> = {
            Home: minimumHeight,
            End: 100,
            ArrowUp: height + 10,
            ArrowDown: height - 10,
          };
          if (Object.hasOwn(next, e.key)) {
            e.preventDefault();
            setHeight(Math.max(minimumHeight, Math.min(100, next[e.key])));
          }
        }}
      />
      <div className="demo-toolbar">
        <div>
          <strong>{site.name}</strong>
          <small>{new URL(site.url).hostname}</small>
        </div>
        <button
          className="demo-size"
          aria-label={widthLabel}
          title={widthLabel}
          onClick={() => setCompact(!compact)}
        >
          {compact ? <Monitor /> : <Smartphone />}
        </button>
        <button
          aria-label="Reload preview"
          title="Reload"
          onClick={() => reload((n) => n + 1)}
        >
          <RotateCw />
        </button>
        <button
          aria-label={toggleLabel}
          title={toggleLabel}
          onClick={() => {
            setHeight(full ? initialHeight : 100);
            trackPortfolioEvent(
              "interface_action",
              full ? "preview_restore" : "preview_expand",
              "demo",
            );
          }}
        >
          {full ? <Minimize2 /> : <Maximize2 />}
        </button>
        <a
          href={site.url}
          target="_blank"
          rel="noopener noreferrer"
          aria-label={linkLabel}
          title={linkLabel}
          {...analyticsAttributes(
            "outbound_clicked",
            site.repo.toLowerCase(),
            "preview",
          )}
        >
          <ArrowUpRight />
        </a>
        <button
          aria-label="Close preview"
          title="Close"
          onClick={() => dismiss()}
        >
          <X />
        </button>
      </div>
      <Frame key={revision} site={site} />
    </dialog>
  );
}
