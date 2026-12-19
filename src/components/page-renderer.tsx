"use client";
import { memo, createContext, useContext, useEffect, useState } from "react";
import {
  createLibrary,
  defineComponent,
  Renderer,
  useRenderNode,
} from "@openuidev/react-lang";
import { z } from "zod/v4";
import { timing } from "./motion";
import { sectionLabel } from "./story-cover";
import { usePuzzle, type Puzzle } from "./use-puzzle";
import { motion, useReducedMotion } from "motion/react";
import { useChat } from "@ai-sdk/react";
import { DefaultChatTransport } from "ai";
import {
  ArrowUpRight,
  BookOpen,
  GitPullRequest,
  Radio,
  Layers,
  AudioLines,
  Newspaper,
  Braces,
} from "lucide-react";
import {
  CareerPanel,
  LeadershipPanel,
  AchievementsPanel,
  EducationPanel,
  CasePanel,
  ArchivePanel,
} from "./resume-panels";
import {
  BenchmarkPanel,
  ImplementationPanel,
  LessonsPanel,
} from "./field-panels";
import { AboutPanel } from "./about-panel";
import { SkillsPanel } from "./skills-panel";
import { PreviewButton } from "./live-preview";
import { type Sections, useGuideLayout } from "./guide-layout";
import { selectedWork } from "@/content/profile";
import {
  type Block,
  type RepoMessage,
  defaultSource,
  sources,
  urlFor,
  blocks,
} from "@/lib/view-plan";
import {
  analyticsAttributes,
  trackPortfolioEvent,
} from "@/lib/portfolio-analytics";
import { storyColumns } from "@/lib/story-layout";
import "./page-renderer.css";
import {
  SourceCards,
  Contributions as ActivityGraph,
  RecentActivity,
  Languages as RepositoryGraph,
  Metrics as KeyFigures,
} from "./portfolio-metrics";

const Slots = createContext<Sections | null>(null);
function Projects() {
  const { layout, focus } = useGuideLayout();
  const [selected, setSelected] = useState(
    focus >= 0 ? focus : defaultSource[layout],
  );
  useEffect(
    () => setSelected(focus >= 0 ? focus : defaultSource[layout]),
    [focus, layout],
  );
  const source = sources[selected];
  const { messages, sendMessage, status, stop } = useChat<RepoMessage>({
    transport: new DefaultChatTransport({
      api: "/api/guide-projects",
      prepareSendMessagesRequest: () => ({ body: {} }),
    }),
    onError: () => trackPortfolioEvent("guide_step", "context_unavailable"),
  });
  useEffect(() => {
    // Defer until mounted, including under Strict Mode. Never transmit input.
    const start = setTimeout(() => {
      void sendMessage({ text: "catalog" });
    }, 0);
    return () => {
      clearTimeout(start);
      void stop();
    };
  }, [sendMessage, stop]);
  const data = messages
    .flatMap((m) => m.parts)
    .filter((p) => p.type === "data-repository")
    .find((p) => p.data.repo === source.repo)?.data;
  const sections = layout === 1 ? data?.implementation : data?.features;
  const fetching = status === "streaming" || status === "submitted";
  const reduced = useReducedMotion();
  useEffect(() => {
    if (data)
      trackPortfolioEvent(
        "guide_step",
        "repo_loaded",
        data.source.toLowerCase(),
      );
  }, [data]);
  return (
    <section
      id="projects"
      className="guide-projects wrap"
      data-portfolio-view="repository_explorer"
    >
      <h2 className="comic-heading">
        {
          [
            "Project portfolio",
            "Source code",
            "Product examples",
            "Side projects",
          ][layout]
        }
        <span>.</span>
      </h2>
      <div className="repo-desk">
        <div
          role="group"
          aria-label="Choose a GitHub project"
          className="repo-choices"
        >
          {sources.map((item, i) => {
            const Icon = [
              AudioLines,
              Layers,
              Newspaper,
              Braces,
              GitPullRequest,
              Radio,
            ][i];
            return (
              <button
                key={item.repo}
                aria-pressed={selected === i}
                {...analyticsAttributes(
                  "guide_action",
                  item.repo.toLowerCase(),
                  "repo_switch",
                )}
                onClick={() => setSelected(i)}
              >
                <Icon size={21} />
                <span>
                  {item.name}
                  <small>{item.area}</small>
                </span>
              </button>
            );
          })}
        </div>
        <motion.article
          aria-live="polite"
          key={source.repo}
          initial={reduced ? false : { opacity: 0, y: 8 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: reduced ? 0 : timing.switch }}
        >
          <h3>
            {source.name}
            <PreviewButton repo={source.repo} name={source.name} />
          </h3>
          <p>{source.summary}</p>
          <div className="project-readme">
            <strong>
              <BookOpen size={16} />{" "}
              {data && data.source !== "Portfolio"
                ? "README excerpt"
                : "Project notes"}
            </strong>
            {sections?.length ? (
              <ul>
                {sections.slice(0, 2).map((line, i) => (
                  <li key={i}>{line}</li>
                ))}
              </ul>
            ) : (
              <p>{source.detail}</p>
            )}
            {data && data.headings.length > 0 && (
              <details data-portfolio-disclosure="readme">
                <summary>More from the README</summary>
                <p>{data.summary}</p>
                <ul>
                  {(layout === 1 ? data.features : data.implementation)
                    .slice(0, 3)
                    .map((line, i) => (
                      <li key={i}>{line}</li>
                    ))}
                </ul>
                <div className="readme-links">
                  {data.headings.map((h) => (
                    <a
                      key={h}
                      href={
                        urlFor(source) +
                        "#" +
                        encodeURIComponent(
                          h
                            .toLowerCase()
                            .replace(/[^a-z0-9 -]/g, "")
                            .replaceAll(" ", "-"),
                        )
                      }
                      {...analyticsAttributes(
                        "outbound_clicked",
                        source.repo.toLowerCase(),
                        "readme",
                      )}
                    >
                      {h} <ArrowUpRight size={14} aria-hidden />
                    </a>
                  ))}
                </div>
              </details>
            )}
          </div>
          <a
            href={urlFor(source) + "#readme"}
            {...analyticsAttributes(
              "outbound_clicked",
              source.repo.toLowerCase(),
              "repo_detail",
            )}
          >
            Open GitHub <ArrowUpRight size={18} />
          </a>
          {fetching && !data && <small>Loading the README…</small>}
        </motion.article>
      </div>
    </section>
  );
}
function Outcomes() {
  const { layout, project, pick } = useGuideLayout();
  const order = [project, ...[0, 1, 2].filter((i) => i !== project)];
  return (
    <section
      id="results"
      className="guide-results"
      data-portfolio-view="outcomes"
    >
      <div className="wrap">
        <h2 className="comic-heading">
          {
            [
              "What I delivered",
              "Implementation notes",
              "Client results",
              "Project results",
            ][layout]
          }
          <span>.</span>
        </h2>
        <div className="result-grid">
          {order.map((i) => {
            const item = selectedWork[i];
            return (
              <article key={item.id}>
                <h3>
                  {item.name}
                  {item.repo && (
                    <PreviewButton repo={item.repo} name={item.name} />
                  )}
                </h3>
                <strong>
                  {layout === 1 ? item.contribution : item.outcome}
                </strong>
                {layout === 1 && <p>{item.outcome}</p>}
                <a
                  href="#portfolio"
                  onClick={() => pick(i)}
                  {...analyticsAttributes("guide_action", item.id, "evidence")}
                >
                  See project <ArrowUpRight size={16} />
                </a>
              </article>
            );
          })}
        </div>
        {layout === 2 && (
          <a
            href="#contact"
            className="proposal"
            {...analyticsAttributes("guide_action", "contact", "cases")}
          >
            Discuss a project <ArrowUpRight size={19} />
          </a>
        )}
      </div>
    </section>
  );
}
const slot = (name: string, key: keyof Sections) =>
  defineComponent({
    name,
    description: name,
    props: z.object({}),
    component: () => useContext(Slots)?.[key] ?? null,
  });
const Work = slot("Work", "work"),
  Writing = slot("Writing", "writing");
const Bio = defineComponent({
  name: "Bio",
  description: "Biography and profile-specific work",
  props: z.object({}),
  component: AboutPanel,
});
const Career = defineComponent({
  name: "Career",
  description: "Employment history",
  props: z.object({}),
  component: CareerPanel,
});
const Repos = defineComponent({
  name: "Repos",
  description: "GitHub repository explorer",
  props: z.object({}),
  component: Projects,
});
const Evidence = defineComponent({
  name: "Evidence",
  description: "Project results",
  props: z.object({}),
  component: Outcomes,
});
const Benchmarks = defineComponent({
  name: "Benchmarks",
  description: "Measured Lychee AI trials with sample sizes and units",
  props: z.object({}),
  component: BenchmarkPanel,
});
const Implementation = defineComponent({
  name: "Implementation",
  description: "Interactive implementation diagrams for cited field notes",
  props: z.object({}),
  component: ImplementationPanel,
});
const Lessons = defineComponent({
  name: "Lessons",
  description: "Interactive workshop examples and engineering trade-offs",
  props: z.object({}),
  component: LessonsPanel,
});
const Sources = defineComponent({
  name: "Sources",
  description: "Résumé and repository excerpts",
  props: z.object({}),
  component: SourceCards,
});
const Contributions = defineComponent({
  name: "Contributions",
  description: "GitHub activity by month",
  props: z.object({}),
  component: ActivityGraph,
});
const Recent = defineComponent({
  name: "Recent",
  description: "Recent GitHub pushes and pull request events by repository",
  props: z.object({}),
  component: RecentActivity,
});
const Languages = defineComponent({
  name: "Languages",
  description: "Primary languages and stars",
  props: z.object({}),
  component: RepositoryGraph,
});
const Metrics = defineComponent({
  name: "Metrics",
  description: "Reported project and work metrics",
  props: z.object({}),
  component: KeyFigures,
});
const Leadership = defineComponent({
  name: "Leadership",
  description: "Team leadership and responsibilities",
  props: z.object({}),
  component: LeadershipPanel,
});
const Education = defineComponent({
  name: "Education",
  description: "Education and qualifications",
  props: z.object({}),
  component: EducationPanel,
});
const Skills = defineComponent({
  name: "Skills",
  description: "Skills listed on the résumé",
  props: z.object({}),
  component: SkillsPanel,
});
const Achievements = defineComponent({
  name: "Achievements",
  description: "Grants, nominations and competitions",
  props: z.object({}),
  component: AchievementsPanel,
});
const CaseStudy = defineComponent({
  name: "CaseStudy",
  description: "Project implementation and outcomes",
  props: z.object({}),
  component: CasePanel,
});
const Archive = defineComponent({
  name: "Archive",
  description: "Search public GitHub repositories",
  props: z.object({}),
  component: ArchivePanel,
});
const Page = defineComponent({
  name: "Page",
  description: "Portfolio sections in reading order",
  props: z.object({
    sections: z.array(
      z.union([
        Work.ref,
        Bio.ref,
        Writing.ref,
        Career.ref,
        Repos.ref,
        Evidence.ref,
        Sources.ref,
        Benchmarks.ref,
        Implementation.ref,
        Lessons.ref,
        Contributions.ref,
        Recent.ref,
        Languages.ref,
        Metrics.ref,
        Leadership.ref,
        Education.ref,
        Skills.ref,
        Achievements.ref,
        CaseStudy.ref,
        Archive.ref,
      ]),
    ),
  }),
  component: ({ props }) => {
    const render = useRenderNode();
    return <>{render(props.sections)}</>;
  },
});
const library = createLibrary({
  components: [
    Page,
    Work,
    Bio,
    Writing,
    Career,
    Repos,
    Evidence,
    Sources,
    Benchmarks,
    Implementation,
    Lessons,
    Contributions,
    Recent,
    Languages,
    Metrics,
    Leadership,
    Education,
    Skills,
    Achievements,
    CaseStudy,
    Archive,
  ],
  root: "Page",
});
// OpenUI programs are constant. Context still delivers changes to the panel
// inside the renderer, without reparsing its program on a grid move.
const Section = memo(function Section({ name }: { name: Block }) {
  return (
    <Renderer
      response={`root = Page([${name}()])`}
      library={library}
      isStreaming={false}
      onError={(errors) => {
        if (errors.length) trackPortfolioEvent("guide_step", "renderer_error");
      }}
    />
  );
});

export default function PageRenderer({
  sections,
  puzzle,
}: {
  sections: Sections;
  puzzle: Puzzle | null;
}) {
  const grid = usePuzzle(puzzle);
  const view = useGuideLayout();
  const reduced = useReducedMotion();
  const order = blocks(view);
  const widths = storyColumns(order);
  return (
    <Slots.Provider value={sections}>
      <div
        className="story-grid"
        ref={grid}
        data-puzzle={puzzle?.columns}
        style={
          puzzle
            ? {
                gridTemplateRows:
                  "repeat(" +
                  Math.ceil(order.length / puzzle.columns) +
                  ",minmax(0,1fr))",
              }
            : undefined
        }
      >
        {order.map((name, i) => (
          <motion.div
            key={name}
            data-section={name}
            data-caption={puzzle ? sectionLabel(name) : undefined}
            tabIndex={-1}
            data-span={widths[i]}
            data-number={String(i + 1).padStart(2, "0")}
            // Shuffles animate their own tiles. Measure only new answers.
            layoutDependency={view.intentId}
            layout={reduced || puzzle ? false : "position"}
            initial={reduced || puzzle ? false : { opacity: 0, y: 18 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{
              duration: reduced ? 0 : timing.switch,
              delay: reduced ? 0 : Math.min(i, 3) * 0.05,
              layout: { duration: timing.reveal, ease: [0.22, 1, 0.36, 1] },
            }}
          >
            <Section name={name} />
          </motion.div>
        ))}
      </div>
    </Slots.Provider>
  );
}
