"use client";
import {
  createContext,
  useContext,
  useEffect,
  useRef,
  useState,
  type ReactNode,
} from "react";
import {
  ArrowUpRight,
  Maximize2,
  Minimize2,
  Monitor,
  Play,
  RotateCw,
  Smartphone,
  X,
} from "lucide-react";
import { demos, findDemo, standalone, type Demo } from "@/lib/demos";
import {
  analyticsAttributes,
  trackPortfolioEvent,
} from "@/lib/portfolio-analytics";
import "./live-preview.css";

type Selection = { demo: Demo; trigger: HTMLElement };
const Preview = createContext<{
  selection: Selection | null;
  show: (demo: Demo, trigger: HTMLElement) => void;
  close: () => void;
}>({ selection: null, show: () => {}, close: () => {} });
export function PreviewProvider({
  children,
  view,
}: {
  children: ReactNode;
  view: number;
}) {
  const [selection, set] = useState<Selection | null>(null);
  useEffect(() => set(null), [view]);
  function show(demo: Demo, trigger: HTMLElement) {
    set({ demo, trigger });
    trackPortfolioEvent(
      "interface_action",
      "preview_open",
      demo.repo.toLowerCase(),
    );
  }
  function close() {
    if (selection) {
      trackPortfolioEvent(
        "interface_action",
        "preview_close",
        selection.demo.repo.toLowerCase(),
      );
      const trigger = selection.trigger;
      set(null);
      requestAnimationFrame(() => {
        if (trigger.isConnected) trigger.focus();
      });
    }
  }
  return (
    <Preview.Provider value={{ selection, show, close }}>
      {children}
    </Preview.Provider>
  );
}

export function PreviewLink({ repo }: { repo: string }) {
  const { show } = useContext(Preview);
  const demo = findDemo(repo);
  const direct = standalone(repo);
  if (!demo && !direct) return null;
  return (
    <span className="preview-links">
      {demo && (
        <button
          type="button"
          onClick={(e) => show(demo, e.currentTarget)}
          aria-controls="demo-stage"
        >
          <Play size={14} fill="currentColor" />
          Preview
        </button>
      )}
      {direct && (
        <a
          href={direct}
          target="_blank"
          rel="noopener noreferrer"
          {...analyticsAttributes(
            "outbound_clicked",
            repo.toLowerCase(),
            "standalone",
          )}
        >
          Open app <ArrowUpRight size={15} />
        </a>
      )}
    </span>
  );
}

function Frame({ demo }: { demo: Demo }) {
  const [state, set] = useState<"loading" | "slow" | "loaded">("loading");
  useEffect(() => {
    if (state !== "loading") return;
    const timer = setTimeout(() => set("slow"), 12000);
    return () => clearTimeout(timer);
  }, [state]);
  return (
    <div className="demo-window">
      {state !== "loaded" && (
        <div className="demo-status" role="status">
          {state === "loading"
            ? "Loading " + demo.name + "…"
            : "Taking longer than usual. Try opening the site in a new tab."}
        </div>
      )}
      <iframe
        title={demo.title}
        src={demo.url}
        sandbox="allow-scripts allow-same-origin"
        referrerPolicy="no-referrer"
        allow="camera 'none'; microphone 'none'; geolocation 'none'; payment 'none'; usb 'none'; bluetooth 'none'"
        onLoad={() => set("loaded")}
      />
    </div>
  );
}
export function LivePreview() {
  const { selection, show, close } = useContext(Preview);
  const [compact, resize] = useState(false);
  const [expanded, expand] = useState(false);
  const [revision, reload] = useState(0);
  const ref = useRef<HTMLDialogElement>(null);
  const demo = selection?.demo;
  const app = demo && standalone(demo.repo);
  useEffect(() => {
    const panel = ref.current;
    if (!selection || !panel) {
      expand(false);
      resize(false);
      return;
    }
    if (!panel.open) panel.show();
    panel.focus({ preventScroll: true });
    panel.scrollIntoView({
      block: "start",
      behavior: matchMedia("(prefers-reduced-motion: reduce)").matches
        ? "instant"
        : "smooth",
    });
  }, [selection]);
  function toggle() {
    const panel = ref.current;
    if (!panel) return;
    panel.close();
    if (expanded) {
      panel.show();
      panel.scrollIntoView({ block: "start", behavior: "instant" });
    } else panel.showModal();
    expand(!expanded);
    trackPortfolioEvent(
      "interface_action",
      expanded ? "preview_restore" : "preview_expand",
      "demo",
    );
  }
  return (
    <div className="live-preview" id="demo-stage">
      <div className="demo-list" role="group" aria-label="Project previews">
        <strong>Live previews</strong>
        {demos.map((item) => (
          <button
            key={item.repo}
            type="button"
            aria-pressed={demo === item}
            onClick={(e) => show(item, e.currentTarget)}
          >
            <Play size={13} fill="currentColor" />
            {item.name}
          </button>
        ))}
      </div>
      {demo && (
        <dialog
          ref={ref}
          className="demo-panel"
          aria-label={demo.title}
          data-compact={compact}
          onCancel={(e) => {
            e.preventDefault();
            if (expanded) toggle();
            else close();
          }}
          onKeyDown={(e) => {
            if (e.key === "Escape" && !expanded) {
              e.preventDefault();
              close();
            }
          }}
        >
          <div className="demo-toolbar">
            <strong>{demo.title}</strong>
            <button
              className="demo-size"
              title={compact ? "Full width" : "Mobile width"}
              aria-label={compact ? "Full width" : "Mobile width"}
              onClick={() => resize(!compact)}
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
              aria-label={
                expanded ? "Restore inline preview" : "Expand preview"
              }
              title={expanded ? "Restore" : "Expand"}
              onClick={toggle}
            >
              {expanded ? <Minimize2 /> : <Maximize2 />}
            </button>
            <a
              href={demo.url}
              target="_blank"
              rel="noopener noreferrer"
              aria-label="Open preview in a new tab"
              title="Open in a new tab"
              {...analyticsAttributes(
                "outbound_clicked",
                demo.repo.toLowerCase(),
                "preview",
              )}
            >
              <ArrowUpRight />
            </a>
            <button aria-label="Close preview" title="Close" onClick={close}>
              <X />
            </button>
          </div>
          <Frame key={demo.repo + revision} demo={demo} />
          <div className="demo-caption">
            <span>
              {demo.repo === "SUTD-ReQuest"
                ? "Open in a new tab to save or connect a device."
                : new URL(demo.url).hostname}
            </span>
            <a
              href={app ?? demo.url}
              target="_blank"
              rel="noopener noreferrer"
              {...analyticsAttributes(
                "outbound_clicked",
                demo.repo.toLowerCase(),
                app ? "standalone" : "preview",
              )}
            >
              {app ? "Open app" : "Open site"} <ArrowUpRight size={15} />
            </a>
          </div>
        </dialog>
      )}
    </div>
  );
}
