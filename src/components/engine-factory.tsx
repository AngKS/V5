"use client";

import Link from "next/link";
import { useCallback, useEffect, useRef, useState } from "react";
import {
  ArrowLeft,
  ArrowRight,
  ChevronDown,
  Grid2X2,
  Hand,
  Orbit,
  Pause,
  Play,
  Scan,
  X,
  ZoomIn,
  ZoomOut,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuRadioGroup,
  DropdownMenuRadioItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { engineStations } from "@/content/engine";
import type { EngineScene } from "@/lib/engine-scene";
import {
  analyticsAttributes,
  trackPortfolioEvent,
} from "@/lib/portfolio-analytics";
import { useBreachMode } from "@/lib/breach-mode";

export function EngineFactory({
  modelUrl,
  breachModelUrl,
}: {
  modelUrl?: string;
  breachModelUrl?: string;
}) {
  const breached = useBreachMode();
  const breachState = useRef(breached);
  const [selected, setSelected] = useState<string | null>(null);
  const [detailsReady, setDetailsReady] = useState(false);
  const [desktop, setDesktop] = useState(false);
  const [status, setStatus] = useState<"loading" | "ready" | "unavailable">(
    "loading",
  );
  const [paused, setPaused] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);
  const [navigation, setNavigation] = useState<"orbit" | "pan">("orbit");
  const canvasHost = useRef<HTMLDivElement>(null);
  const detail = useRef<HTMLElement>(null);
  const selector = useRef<HTMLButtonElement>(null);
  const scene = useRef<EngineScene | null>(null);
  const markers = useRef(new Map<string, HTMLButtonElement>());
  const selection = useRef<string | null>(null);
  const focusDetails = useRef(true);
  const pauseState = useRef(paused);
  const stationIndex = engineStations.findIndex((item) => item.id === selected);
  const station = engineStations[stationIndex];
  const previousStation = station
    ? engineStations[
        (stationIndex - 1 + engineStations.length) % engineStations.length
      ]
    : null;
  const nextStation = station
    ? engineStations[(stationIndex + 1) % engineStations.length]
    : null;

  const select = useCallback((id: string) => {
    if (selection.current !== id)
      trackPortfolioEvent("engine_station_selected", id);
    focusDetails.current = true;
    selection.current = id;
    setSelected(id);
    setDetailsReady(!scene.current);
    scene.current?.select(id);
    if (window.matchMedia("(max-width: 899px)").matches) {
      const stage = canvasHost.current?.parentElement;
      // User-triggered navigation only: reveal the camera when navigation is below
      // the fold. Keep ordinary reading, dragging and focus changes scroll-free.
      if (stage && stage.getBoundingClientRect().top < -1) {
        stage.scrollIntoView({
          block: "start",
          behavior: window.matchMedia("(prefers-reduced-motion: reduce)")
            .matches
            ? "instant"
            : "smooth",
        });
      }
    }
  }, []);

  const reset = useCallback(() => {
    trackPortfolioEvent("interface_action", "reset", "engine");
    selection.current = null;
    setSelected(null);
    setDetailsReady(false);
    scene.current?.reset();
  }, []);

  const close = useCallback(() => {
    trackPortfolioEvent("interface_action", "close_station", "engine");
    reset();
    selector.current?.focus({ preventScroll: true });
  }, [reset]);

  useEffect(() => {
    const query = window.matchMedia("(min-width: 900px)");
    const update = () => setDesktop(query.matches);
    update();
    query.addEventListener("change", update);
    return () => query.removeEventListener("change", update);
  }, []);

  useEffect(() => {
    let disposed = false;
    let instance: EngineScene | null = null;
    void import("@/lib/engine-scene")
      .then(({ createEngineScene }) => {
        if (disposed || !canvasHost.current) return;
        instance = createEngineScene({
          container: canvasHost.current,
          markers: markers.current,
          stations: engineStations,
          modelUrl,
          breachModelUrl,
          onSelect: select,
          onReset: reset,
          onFocus: (id, moveFocus = true) => {
            if (!disposed && selection.current === id) {
              focusDetails.current = moveFocus;
              setDetailsReady(Boolean(id));
            }
          },
          onUnavailable: () => {
            if (!disposed) {
              scene.current = null;
              trackPortfolioEvent("engine_render_unavailable", "webgl");
              setStatus("unavailable");
              setDetailsReady(true);
            }
          },
          onReady: () => {
            if (!disposed) setStatus("ready");
          },
        });
        scene.current = instance;
        if (selection.current) instance.select(selection.current);
        instance.pause(pauseState.current);
        instance.breach(breachState.current);
      })
      .catch(() => {
        if (!disposed) {
          trackPortfolioEvent("engine_render_unavailable", "scene");
          setStatus("unavailable");
          setDetailsReady(true);
        }
      });
    return () => {
      disposed = true;
      instance?.dispose();
      scene.current = null;
    };
  }, [select, reset, modelUrl, breachModelUrl]);

  useEffect(() => {
    breachState.current = breached;
    scene.current?.breach(breached);
  }, [breached]);

  useEffect(() => {
    if (!selected || menuOpen) return;
    const onKey = (event: KeyboardEvent) => {
      if (event.key === "Escape" && !event.defaultPrevented) {
        event.preventDefault();
        close();
      }
    };
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, [selected, menuOpen, close]);

  useEffect(() => {
    if (
      selected &&
      detailsReady &&
      desktop &&
      !menuOpen &&
      focusDetails.current
    )
      detail.current?.focus({ preventScroll: true });
  }, [selected, detailsReady, desktop, menuOpen]);

  function toggleMotion() {
    const next = !paused;
    trackPortfolioEvent(
      "interface_action",
      next ? "pause" : "resume",
      "engine",
    );
    setPaused(next);
    pauseState.current = next;
    scene.current?.pause(next);
  }

  function setNavigationMode(mode: "orbit" | "pan") {
    if (navigation !== mode)
      trackPortfolioEvent("interface_action", mode, "engine");
    setNavigation(mode);
    scene.current?.navigate(mode);
  }

  return (
    <section className="engine-floor" aria-label="Interactive factory">
      <div className={`engine-stage engine-stage--${status}`}>
        <div
          className="engine-canvas"
          ref={canvasHost}
          tabIndex={status === "ready" ? 0 : -1}
          role="region"
          aria-label="3D factory view"
          aria-description={`Drag to ${navigation === "pan" ? "pan" : "orbit and tilt"}. Right-drag or Shift-drag to pan. Scroll or pinch to zoom. Two fingers pan. Arrow keys pan, Shift with arrow keys rotates, plus and minus zoom, and Home resets.`}
        />
        {status !== "ready" && (
          <p className="engine-fallback" role="status">
            {status === "loading"
              ? "Loading…"
              : "The 3D view is unavailable. Choose a station to read its details."}
          </p>
        )}
        <div className="engine-markers" hidden={status !== "ready"}>
          {engineStations.map((item) => (
            <button
              key={item.id}
              type="button"
              ref={(element) => {
                if (element) markers.current.set(item.id, element);
                else markers.current.delete(item.id);
              }}
              className="engine-marker"
              aria-label={`Inspect ${item.name}`}
              aria-pressed={selected === item.id}
              aria-controls={
                station && (!desktop || detailsReady)
                  ? "engine-detail"
                  : undefined
              }
              onClick={() => select(item.id)}
            >
              {item.number}
              <span className="engine-marker-name">{item.name}</span>
            </button>
          ))}
        </div>
        <header className="engine-toolbar">
          <div className="engine-title">
            <Button asChild size="icon" className="engine-back">
              <Link
                href="/"
                aria-label="Back to home"
                {...analyticsAttributes("navigation_clicked", "home", "engine")}
                title="Back to home"
              >
                <ArrowLeft aria-hidden="true" />
              </Link>
            </Button>
            <h1>
              <button
                type="button"
                className="engine-title-reset"
                onClick={reset}
                aria-label="Reset the engine room view"
                title="Reset view"
              >
                Engine room
              </button>
            </h1>
          </div>
          <DropdownMenu
            open={menuOpen}
            onOpenChange={(open) => {
              if (open)
                trackPortfolioEvent(
                  "interface_action",
                  "open_station_selector",
                  "engine",
                );
              setMenuOpen(open);
            }}
            modal={false}
          >
            <DropdownMenuTrigger asChild>
              <Button
                ref={selector}
                id="engine-station-select"
                className="engine-station-trigger"
                aria-label={`Choose a station, ${station?.name ?? "All stations"}`}
              >
                <Grid2X2 aria-hidden="true" />
                <span>{station?.name ?? "All stations"}</span>
                <ChevronDown
                  className="engine-station-chevron"
                  aria-hidden="true"
                />
              </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent
              align="end"
              collisionPadding={14}
              onCloseAutoFocus={(event) => {
                event.preventDefault();
                // A settled station may already own focus. Never scroll either
                // the page or the canvas while restoring keyboard focus.
                if (document.activeElement !== detail.current)
                  selector.current?.focus({ preventScroll: true });
              }}
            >
              <DropdownMenuRadioGroup
                value={selected ?? "all"}
                onValueChange={(id) => (id === "all" ? reset() : select(id))}
              >
                <DropdownMenuRadioItem value="all">
                  <Grid2X2 aria-hidden="true" />
                  All stations
                </DropdownMenuRadioItem>
                <DropdownMenuSeparator />
                {engineStations.map((item) => (
                  <DropdownMenuRadioItem
                    key={item.id}
                    value={item.id}
                    textValue={item.name}
                  >
                    <span className="engine-station-number">{item.number}</span>
                    {item.name}
                  </DropdownMenuRadioItem>
                ))}
              </DropdownMenuRadioGroup>
            </DropdownMenuContent>
          </DropdownMenu>
        </header>
        <div
          className="engine-view-controls"
          aria-label="Factory view controls"
        >
          <Button
            variant="ghost"
            size="icon"
            type="button"
            onClick={() => setNavigationMode("orbit")}
            disabled={status !== "ready"}
            aria-label="Orbit and tilt"
            aria-pressed={navigation === "orbit"}
            title="Orbit and tilt"
          >
            <Orbit aria-hidden="true" />
          </Button>
          <Button
            variant="ghost"
            size="icon"
            type="button"
            onClick={() => setNavigationMode("pan")}
            disabled={status !== "ready"}
            aria-label="Pan"
            aria-pressed={navigation === "pan"}
            title="Pan"
          >
            <Hand aria-hidden="true" />
          </Button>
          <span className="engine-control-divider" aria-hidden="true" />
          <Button
            variant="ghost"
            size="icon"
            type="button"
            onClick={() => scene.current?.zoom(1)}
            {...analyticsAttributes("interface_action", "zoom_in", "engine")}
            disabled={status !== "ready"}
            aria-label="Zoom in"
            title="Zoom in"
          >
            <ZoomIn aria-hidden="true" />
          </Button>
          <Button
            variant="ghost"
            size="icon"
            type="button"
            onClick={() => scene.current?.zoom(-1)}
            {...analyticsAttributes("interface_action", "zoom_out", "engine")}
            disabled={status !== "ready"}
            aria-label="Zoom out"
            title="Zoom out"
          >
            <ZoomOut aria-hidden="true" />
          </Button>
          <Button
            variant="ghost"
            size="icon"
            type="button"
            onClick={reset}
            disabled={status !== "ready" && !selected}
            aria-label="Reset view"
            title="Reset view"
          >
            <Scan aria-hidden="true" />
          </Button>
          <Button
            variant="ghost"
            size="icon"
            type="button"
            onClick={toggleMotion}
            disabled={status !== "ready"}
            aria-pressed={paused}
            aria-label={paused ? "Resume animation" : "Pause animation"}
            title={paused ? "Resume animation" : "Pause animation"}
          >
            {paused ? (
              <Play aria-hidden="true" />
            ) : (
              <Pause aria-hidden="true" />
            )}
          </Button>
        </div>
      </div>
      {station && (!desktop || detailsReady) && (
        <section
          ref={detail}
          className="engine-detail"
          id="engine-detail"
          role={desktop ? "dialog" : "region"}
          aria-modal={desktop ? false : undefined}
          aria-labelledby="engine-detail-title"
          tabIndex={-1}
        >
          <div className="engine-detail-header">
            <h2 id="engine-detail-title">
              <span>{station.number}</span>
              {station.name}
            </h2>
            <Button
              variant="ghost"
              size="icon"
              type="button"
              className="engine-close"
              onClick={close}
              aria-label="Close details"
            >
              <X aria-hidden="true" />
            </Button>
          </div>
          <div
            key={station.id}
            className="engine-detail-copy"
            role="region"
            aria-label="Station description"
            tabIndex={0}
          >
            <p>{station.description}</p>
            <p>{station.detail}</p>
            <a
              className="engine-source"
              href="https://github.com/AngKS/V5"
              {...analyticsAttributes("outbound_clicked", "source", "engine")}
              target="_blank"
              rel="noreferrer"
            >
              GitHub
            </a>
          </div>
          <div className="engine-detail-footer">
            {previousStation && (
              <Button
                type="button"
                aria-label={`Previous section, ${previousStation.name}`}
                onClick={() => select(previousStation.id)}
              >
                <ArrowLeft aria-hidden="true" />
                Previous
              </Button>
            )}
            {nextStation && (
              <Button
                type="button"
                aria-label={`Next section, ${nextStation.name}`}
                onClick={() => select(nextStation.id)}
              >
                Next
                <ArrowRight aria-hidden="true" />
              </Button>
            )}
          </div>
        </section>
      )}
    </section>
  );
}
