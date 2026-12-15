"use client";
import { timing } from "./motion";
import "./projects-carousel.css";
import {
  analyticsAttributes,
  trackPortfolioEvent,
} from "@/lib/portfolio-analytics";
import { PreviewButton } from "./live-preview";
import { PanelLoader } from "./panel-loader";
import { useCallback, useEffect, useId, useRef, useState } from "react";
import {
  AnimatePresence,
  motion,
  useInView,
  useReducedMotion,
} from "motion/react";
import { useGuideLayout } from "./adaptive-page";
import { selectedWork } from "@/content/profile";
import { blocks } from "@/lib/view-plan";
import { formatProjectDate } from "@/lib/project-date";
import type { ProjectPage } from "@/lib/projects";
import {
  createProjectBuffer,
  type ProjectPageSize,
} from "@/lib/project-buffer";

export function ProjectsCarousel() {
  const region = useRef<HTMLDivElement>(null);
  const viewport = useRef<HTMLDivElement>(null);
  const viewportId = useId();
  const navigating = useRef(false);
  const wheel = useRef({ last: 0, distance: 0, fired: false });
  const visible = useInView(region, { once: true, margin: "200px" });
  const reduced = useReducedMotion();
  const [page, setPage] = useState(0);
  const [pageSize, setPageSize] = useState<ProjectPageSize>(3);
  const [data, setData] = useState<ProjectPage | null>(null);
  const [archiveTotal, setArchiveTotal] = useState<number | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [retry, setRetry] = useState(0);
  const [direction, setDirection] = useState(1);
  const [buffer] = useState(() => createProjectBuffer(null));
  const touch = useRef<{ x: number; y: number } | null>(null);
  const featuredPages = Math.ceil(selectedWork.length / pageSize);
  const archivePage = page - featuredPages;
  const showingFeatured = archivePage < 0;
  const totalPages =
    archiveTotal === null
      ? null
      : featuredPages + Math.ceil(archiveTotal / pageSize);
  const nextAvailable =
    totalPages === null ? page < featuredPages : page < totalPages - 1;
  const busy =
    !showingFeatured && (loading || (!error && data?.page !== archivePage));
  const view = useGuideLayout();
  const { layout, project } = view;
  const hasResults = blocks(view).includes("Evidence");
  const projects =
    layout === 1 || layout === 2
      ? [selectedWork[project], ...selectedWork.filter((_, i) => i !== project)]
      : selectedWork;
  const featured = showingFeatured
    ? projects.slice(page * pageSize, (page + 1) * pageSize)
    : [];

  useEffect(() => {
    navigating.current = false;
    setPage(0);
  }, [layout, project]);
  useEffect(() => () => buffer.cancel(), [buffer]);
  useEffect(() => {
    const media = matchMedia("(max-width: 700px)");
    const resize = () => {
      navigating.current = false;
      setPageSize(media.matches ? 1 : 3);
      setPage(0);
    };
    resize();
    media.addEventListener("change", resize);
    return () => media.removeEventListener("change", resize);
  }, []);
  useEffect(() => {
    setError("");
    if (showingFeatured) {
      setLoading(false);
      return;
    }
    const cached = buffer.read(archivePage, pageSize);
    if (cached) {
      setData(cached);
      setArchiveTotal(cached.total);
      setLoading(false);
      void buffer.prefetch(archivePage, pageSize);
      return;
    }
    let active = true;
    setLoading(true);
    buffer
      .load(archivePage, pageSize)
      .then((result) => {
        if (active) {
          setData(result);
          setArchiveTotal(result.total);
          setLoading(false);
          void buffer.prefetch(archivePage, pageSize);
        }
      })
      .catch(() => {
        if (active) {
          navigating.current = false;
          trackPortfolioEvent("archive_load_failed", "catalog");
          setError("Couldn’t load these projects. Give it another try.");
          setLoading(false);
        }
      });
    return () => {
      active = false;
    };
  }, [archivePage, buffer, pageSize, retry, showingFeatured]);

  useEffect(() => {
    if (!visible) return;
    let active = true;
    // Warm the first GitHub batch without depending on it to render featured work.
    void buffer
      .load(0, 3)
      .then((result) => {
        if (active) setArchiveTotal(result.total);
      })
      .catch(() => {});
    return () => {
      active = false;
    };
  }, [buffer, visible]);

  useEffect(() => {
    if (totalPages !== null && page >= totalPages) {
      navigating.current = false;
      setPage(totalPages - 1);
    }
  }, [page, totalPages]);

  useEffect(() => {
    if (!busy) navigating.current = false;
  }, [busy, page]);

  const go = useCallback(
    (next: number, input: "keyboard" | "wheel" | "swipe" | "button") => {
      if (
        busy ||
        navigating.current ||
        next < 0 ||
        (next > page && !nextAvailable) ||
        next === page
      )
        return;
      navigating.current = true;
      trackPortfolioEvent(
        next >= featuredPages ? "archive_page_requested" : "interface_action",
        next > page ? "next" : "previous",
        input,
      );
      setDirection(next > page ? 1 : -1);
      setPage(next);
    },
    [busy, featuredPages, nextAvailable, page],
  );
  useEffect(() => {
    const element = viewport.current;
    if (!element) return;
    const onWheel = (event: WheelEvent) => {
      // Trackpads emit wheel events. Leave vertical scrolling and pinch zoom alone.
      if (
        event.ctrlKey ||
        Math.abs(event.deltaX) <= Math.abs(event.deltaY) * 1.5
      )
        return;
      const now = performance.now();
      const burst = wheel.current;
      if (now - burst.last > 220) {
        burst.distance = 0;
        burst.fired = false;
      }
      burst.last = now;
      const next = page + (event.deltaX > 0 ? 1 : -1);
      if (burst.fired) {
        event.preventDefault();
        return;
      }
      if (
        next < 0 ||
        (next > page && !nextAvailable) ||
        busy ||
        navigating.current
      )
        return;
      event.preventDefault();
      const scale =
        event.deltaMode === 1
          ? 16
          : event.deltaMode === 2
            ? element.clientWidth
            : 1;
      burst.distance += event.deltaX * scale;
      if (Math.abs(burst.distance) >= 55) {
        burst.fired = true;
        go(page + (burst.distance > 0 ? 1 : -1), "wheel");
      }
    };
    element.addEventListener("wheel", onWheel, { passive: false });
    return () => element.removeEventListener("wheel", onWheel);
  }, [go, busy, page, nextAvailable]);
  const slide = {
    enter: (direction: number) => ({
      opacity: reduced ? 1 : 0,
      x: reduced ? 0 : direction * 90,
    }),
    visible: { opacity: 1, x: 0 },
    exit: (direction: number) => ({
      opacity: reduced ? 1 : 0,
      x: reduced ? 0 : -direction * 90,
    }),
  };
  return (
    <div
      ref={region}
      className="repo-carousel"
      role="region"
      aria-roledescription="carousel"
      aria-label="Portfolio projects"
      tabIndex={0}
      onKeyDown={(event) => {
        if (event.target !== event.currentTarget) return;
        if (event.key === "ArrowRight") {
          event.preventDefault();
          go(page + 1, "keyboard");
        }
        if (event.key === "ArrowLeft") {
          event.preventDefault();
          go(page - 1, "keyboard");
        }
      }}
    >
      <noscript>
        <span className="repo-static" hidden />
      </noscript>
      <div
        ref={viewport}
        id={viewportId}
        className="repo-window"
        data-peek-previous={!error && page > 0}
        data-peek-next={!error && nextAvailable}
        aria-busy={busy}
        onTouchStart={(event) => {
          if (event.touches.length !== 1) {
            touch.current = null;
            return;
          }
          touch.current = {
            x: event.touches[0].clientX,
            y: event.touches[0].clientY,
          };
        }}
        onTouchCancel={() => {
          touch.current = null;
        }}
        onTouchEnd={(event) => {
          if (!touch.current) return;
          const dx = event.changedTouches[0].clientX - touch.current.x;
          const dy = event.changedTouches[0].clientY - touch.current.y;
          touch.current = null;
          if (Math.abs(dx) > 60 && Math.abs(dx) > Math.abs(dy) * 1.5)
            go(page + (dx < 0 ? 1 : -1), "swipe");
        }}
      >
        {!showingFeatured && error ? (
          <div className="repo-message" role="alert">
            <p>{error}</p>
            <button
              {...analyticsAttributes("interface_action", "retry", "archive")}
              onClick={() => setRetry((value) => value + 1)}
            >
              Try again
            </button>
          </div>
        ) : busy ? (
          <div role="status">
            <PanelLoader />
          </div>
        ) : (
          <AnimatePresence mode="wait" initial={false} custom={direction}>
            <motion.div
              key={`${pageSize}:${page}`}
              className="repo-cards"
              custom={direction}
              variants={slide}
              initial="enter"
              animate="visible"
              exit="exit"
              transition={{
                duration: reduced ? 0 : timing.switch,
                ease: "easeOut",
              }}
            >
              {featured.map(
                ({
                  id,
                  name,
                  repo,
                  description,
                  contribution,
                  outcome,
                  link,
                }) => (
                  <article className="repo-card repo-card-featured" key={id}>
                    <div className="repo-details">
                      <div className="repo-copy">
                        <h3
                          data-portfolio-view={id}
                          data-portfolio-view-kind="project"
                        >
                          {name}
                          {repo && <PreviewButton repo={repo} name={name} />}
                        </h3>
                        <p>{description}</p>
                        <p>{contribution}</p>
                      </div>
                      {(!hasResults || link) && (
                        <div className="repo-card-bottom">
                          {!hasResults && <p>{outcome}</p>}
                          {link && (
                            <a
                              href={link.href}
                              {...analyticsAttributes(
                                "outbound_clicked",
                                id,
                                "selected_work",
                              )}
                            >
                              {link.label}
                            </a>
                          )}
                        </div>
                      )}
                    </div>
                  </article>
                ),
              )}
              {!showingFeatured &&
                data?.items.map((project, index) => (
                  <article className="repo-card" key={project.repo}>
                    <div className="repo-card-top">
                      <span className="repo-rank">
                        {String(data.page * data.pageSize + index + 1).padStart(
                          2,
                          "0",
                        )}
                      </span>
                      <span className="repo-stars">
                        {project.stars.toLocaleString("en-US")} stars
                      </span>
                    </div>
                    <div className="repo-details">
                      <div
                        className="repo-copy"
                        role="region"
                        aria-label={`About ${project.repo}`}
                        tabIndex={0}
                      >
                        <h3>
                          <a
                            href={project.url}
                            {...analyticsAttributes(
                              "outbound_clicked",
                              project.repo.toLowerCase(),
                              "archive_title",
                            )}
                            target="_blank"
                            rel="noreferrer"
                          >
                            {project.repo
                              .replaceAll("_", " ")
                              .replaceAll("-", " ")}
                          </a>
                          <PreviewButton
                            repo={project.repo}
                            homepage={project.homepage}
                          />
                        </h3>
                        <p>{project.description}</p>
                      </div>
                      <div className="repo-card-bottom">
                        <span className="repo-label">
                          {project.language || "Open source"}
                        </span>
                        <span>
                          {project.activity
                            ? `${project.activitySource === "commit" ? "Committed" : "Pushed"} ${formatProjectDate(project.activity)}`
                            : "Date unavailable"}
                        </span>
                        <a
                          href={project.url}
                          target="_blank"
                          rel="noreferrer"
                          aria-label={`View ${project.repo} on GitHub`}
                          {...analyticsAttributes(
                            "outbound_clicked",
                            project.repo.toLowerCase(),
                            "archive_link",
                          )}
                        >
                          View repository
                        </a>
                      </div>
                    </div>
                  </article>
                ))}
            </motion.div>
          </AnimatePresence>
        )}
      </div>
      <div className="repo-pagination">
        <button
          onClick={() => go(page - 1, "button")}
          type="button"
          aria-disabled={busy || page === 0}
          aria-controls={viewportId}
          aria-label="Previous projects"
        >
          <span>Previous</span>
        </button>
        <div className="repo-page-status">
          <div role="status" aria-live="polite">
            {busy
              ? "Loading projects…"
              : !showingFeatured && error
                ? "Unable to load page"
                : totalPages === null
                  ? `Page ${page + 1}`
                  : `Page ${page + 1} of ${totalPages}`}
          </div>
        </div>
        <button
          onClick={() => go(page + 1, "button")}
          type="button"
          aria-disabled={busy || !nextAvailable}
          aria-controls={viewportId}
          aria-label="Next projects"
        >
          <span>Next</span>
        </button>
      </div>
      {!showingFeatured && data?.approximate && (
        <p className="repo-note">
          Some commit dates are unavailable; latest push dates are used for
          those repositories.
        </p>
      )}
    </div>
  );
}
