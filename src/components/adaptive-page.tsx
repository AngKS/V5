"use client";
import {
  createContext,
  useContext,
  useState,
  useEffect,
  lazy,
  Suspense,
  type ReactNode,
} from "react";
import { ArrowUpRight, CodeXml, BookOpen, Compass } from "lucide-react";
import { profile, selectedWork } from "@/content/profile";
import { analyticsAttributes } from "@/lib/portfolio-analytics";
import { original, restoreView, sources, type View } from "@/lib/view-plan";
import { PreviewProvider } from "./live-preview";
import { ComicArt } from "./art";
import { motion, useReducedMotion } from "motion/react";
import { timing } from "./motion";
import { routes } from "@/lib/guide";
import "./adaptive-page.css";

const storageKey = "portfolio.view.v1";
const acceptanceKey = "portfolio.guide.ack.v1";
const PageRenderer = lazy(() => import("./page-renderer"));
const Layout = createContext({
  ...original,
  pick: (_i: number) => {},
  apply: (_v: View) => {},
  accepted: false,
  acknowledge: () => {},
});
export const useGuideLayout = () => useContext(Layout);
export function AdaptivePage({
  children,
  header,
}: {
  children: ReactNode;
  header: ReactNode;
}) {
  const [view, setView] = useState(original);
  const [accepted, accept] = useState(false);
  useEffect(() => {
    try {
      if (localStorage.getItem(acceptanceKey) === "yes") {
        accept(true);
        setView(restoreView(sessionStorage.getItem(storageKey)));
      }
    } catch {}
  }, []);
  function acknowledge() {
    accept(true);
    try {
      localStorage.setItem(acceptanceKey, "yes");
    } catch {}
  }
  function apply(v: View) {
    setView(v);
    try {
      if (v.layout < 0) sessionStorage.removeItem(storageKey);
      else sessionStorage.setItem(storageKey, JSON.stringify(v));
    } catch {}
  }
  return (
    <Layout.Provider
      value={{
        ...view,
        accepted,
        acknowledge,
        apply,
        pick: (project) => apply({ ...view, project }),
      }}
    >
      <PreviewProvider view={view.layout}>
        {header}
        <main id="main" tabIndex={-1} data-layout={routes[view.layout]?.name}>
          {children}
        </main>
      </PreviewProvider>
    </Layout.Provider>
  );
}
export type Sections = {
  work: ReactNode;
  about: ReactNode;
  writing: ReactNode;
  career: ReactNode;
};
export function AdaptiveSections(sections: Sections) {
  const { layout } = useGuideLayout();
  const standard = (
    <>
      {sections.work}
      {sections.about}
      {sections.writing}
    </>
  );
  if (layout < 0) return standard;
  return (
    <Suspense fallback={standard}>
      <PageRenderer sections={sections} />
    </Suspense>
  );
}
export function AdaptiveBio({
  children,
  career,
}: {
  children: ReactNode;
  career: ReactNode;
}) {
  const { layout } = useGuideLayout();
  return (
    <>
      {children}
      {layout < 0 && career}
    </>
  );
}
export function AdaptiveVisual({ children }: { children: ReactNode }) {
  const { layout, project, focus } = useGuideLayout();
  const reduced = useReducedMotion();
  if (layout !== 1 && layout !== 2 && focus < 0) return children;
  const repository = focus >= 0 ? sources[focus] : null;
  const name = repository?.name ?? selectedWork[project].name;
  const business = !repository && layout === 2;
  const kind =
    focus === 0
      ? "sound"
      : focus === 3 || (!repository && project !== 0)
        ? "system"
        : "hero";
  const destination = repository
    ? "#projects"
    : business
      ? "#results"
      : "#portfolio";
  return (
    <motion.aside
      initial={reduced ? false : { opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: reduced ? 0 : timing.reveal }}
      key={name + layout}
      className="guide-illustration"
    >
      <a
        href={destination}
        {...analyticsAttributes(
          "guide_action",
          repository?.repo.toLowerCase() ?? selectedWork[project].id,
          "illustration",
        )}
      >
        <span>
          {name}
          <ArrowUpRight size={24} />
        </span>
        {business ? (
          <div className="impact-art">
            <strong>{["Published", "< 3 sec", "3 months"][project]}</strong>
            <p>
              {
                [
                  "Chrome Web Store",
                  "Signal to dashboard in prototype tests",
                  "Enterprise pilot before acquisition",
                ][project]
              }
            </p>
          </div>
        ) : (
          <ComicArt kind={kind} />
        )}
        <span>
          {repository?.area ?? (business ? "See results" : "See selected work")}
        </span>
      </a>
    </motion.aside>
  );
}
function ProjectLens({ business }: { business: boolean }) {
  const { project: index, pick } = useGuideLayout();
  const item = selectedWork[index];
  return (
    <>
      <h2>{business ? "Client outcomes" : "How I built it"}</h2>
      <div className="lens-list">
        {(business ? [2, 1, 0] : [0, 1, 2]).map((i) => (
          <button
            key={i}
            aria-pressed={index === i}
            {...analyticsAttributes(
              "guide_action",
              selectedWork[i].id,
              business ? "outcomes" : "build",
            )}
            onClick={() => pick(i)}
          >
            {selectedWork[i].name}
          </button>
        ))}
      </div>
      <div className="lens-note" aria-live="polite" key={index}>
        {business ? (
          <>
            <strong>{item.name}</strong>
            <p>{item.description}</p>
          </>
        ) : (
          <>
            <strong>
              {
                [
                  "Browser extension → AI providers",
                  "BLE beacons → Serverless pipeline → Dashboard",
                  "Document processing → Hybrid search",
                ][index]
              }
            </strong>
            <p>{item.contribution}</p>
          </>
        )}
      </div>
    </>
  );
}
export function AdaptiveIntro({ children }: { children: ReactNode }) {
  const { layout, focus } = useGuideLayout();
  if (layout < 0) return children;
  const route = routes[layout];
  return (
    <div className="profile-lens" key={layout}>
      {focus >= 0 ? (
        <>
          <h2>{sources[focus].name}</h2>
          <p className="lens-note">{sources[focus].summary}</p>
          <a
            className="repo-jump"
            href="#projects"
            {...analyticsAttributes("guide_action", "project_detail", "hero")}
          >
            Explore the project <ArrowUpRight size={17} />
          </a>
        </>
      ) : layout === 0 ? (
        <>
          <h2>Solutions Architect</h2>
          <dl>
            <div>
              <dt>Now</dt>
              <dd>GroundCrew.io · AI onboarding</dd>
            </div>
            <div>
              <dt>Led</dt>
              <dd>Singapore Army · AWS migration</dd>
            </div>
            <div>
              <dt>Study</dt>
              <dd>SUTD · Computer Science and Design</dd>
            </div>
          </dl>
        </>
      ) : layout === 3 ? (
        <>
          <h2>Pick a detour</h2>
          <div className="lens-map">
            {(
              [
                [BookOpen, "Read my writing", "#writing"],
                [CodeXml, "Inside this site", "/engine"],
                [Compass, "My projects", "#portfolio"],
              ] as const
            ).map(([Icon, label, href]) => (
              <a
                key={String(label)}
                href={href}
                {...analyticsAttributes(
                  "guide_action",
                  href.slice(1),
                  "explore",
                )}
              >
                <Icon size={24} />
                {String(label)}
                <ArrowUpRight size={15} />
              </a>
            ))}
          </div>
        </>
      ) : (
        <ProjectLens business={layout === 2} />
      )}
      {layout !== 3 && (
        <div className="lens-actions">
          {route.links.map(([label, href]) => (
            <a
              key={href}
              href={href}
              {...analyticsAttributes(
                "guide_action",
                href.slice(1),
                route.name,
              )}
            >
              {label}
              <ArrowUpRight size={16} />
            </a>
          ))}
          {layout === 1 && (
            <a
              href={profile.github}
              {...analyticsAttributes("guide_action", "github", route.name)}
            >
              GitHub
              <ArrowUpRight size={16} />
            </a>
          )}
        </div>
      )}
    </div>
  );
}
