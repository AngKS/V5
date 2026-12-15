"use client";
import {
  createContext,
  useContext,
  useState,
  Fragment,
  type ReactNode,
} from "react";
import { ArrowUpRight, CodeXml, BookOpen, Compass } from "lucide-react";
import { profile, selectedWork } from "@/content/profile";
import { analyticsAttributes } from "@/lib/portfolio-analytics";
import { routes } from "@/lib/guide";
import "./adaptive-page.css";

const Layout = createContext({
  layout: -1,
  project: 0,
  pick: (_i: number) => {},
  setLayout: (_i: number) => {},
});
export const useGuideLayout = () => useContext(Layout);
export function AdaptivePage({ children }: { children: ReactNode }) {
  const [project, pick] = useState(0);
  const [layout, setLayout] = useState(-1);
  return (
    <Layout.Provider value={{ layout, setLayout, project, pick }}>
      <main id="main" tabIndex={-1} data-layout={routes[layout]?.name}>
        {children}
      </main>
    </Layout.Provider>
  );
}
type Sections = { work: ReactNode; about: ReactNode; writing: ReactNode };
export function AdaptiveSections(sections: Sections) {
  const { layout } = useGuideLayout();
  const order: (keyof Sections)[] =
    layout === 0
      ? ["about", "work", "writing"]
      : layout === 3
        ? ["writing", "about", "work"]
        : layout === 1
          ? ["work", "writing", "about"]
          : ["work", "about", "writing"];
  return order.map((key) => <Fragment key={key}>{sections[key]}</Fragment>);
}
export function AdaptiveBio({
  children,
  career,
}: {
  children: ReactNode;
  career: ReactNode;
}) {
  const { layout } = useGuideLayout();
  return layout === 0 ? (
    <>
      {career}
      {children}
    </>
  ) : (
    <>
      {children}
      {career}
    </>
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
            <strong>{item.outcome}</strong>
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
  const { layout } = useGuideLayout();
  if (layout < 0) return children;
  const route = routes[layout];
  return (
    <div className="profile-lens" key={layout}>
      {layout === 0 ? (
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
