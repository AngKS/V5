"use client";

import { useState, useEffect, useContext, type ReactNode } from "react";
import { motion, useReducedMotion } from "motion/react";
import {
  ArrowUpRight,
  ChevronRight,
  GraduationCap,
  School,
  Trophy,
  Medal,
  Users,
  Flag,
  Lightbulb,
  BookOpen,
  BriefcaseBusiness,
  Search,
} from "lucide-react";
import { jobs, cases, awards, type Spotlight } from "@/lib/resume-stories";
import { analyticsAttributes } from "@/lib/portfolio-analytics";
import { profile, selectedWork } from "@/content/profile";
import { useGuideLayout } from "./guide-layout";
import { Panel } from "./portfolio-metrics";
import { PreviewButton, useWebsites } from "./live-preview";
import { InsightData } from "./use-insights";
import { Button } from "./ui/button";
import { timing } from "./motion";
import "./resume-panels.css";

function selectFrom<T extends { id: Spotlight }>(
  items: readonly T[],
  focus: Spotlight | undefined,
) {
  return items.find((i) => i.id === focus) ?? items[0];
}

function useSelection<T extends { id: Spotlight }>(
  items: readonly T[],
  fallback?: Spotlight,
) {
  const { spotlight } = useGuideLayout();
  const target = selectFrom(items, spotlight ?? fallback);
  const [active, setActive] = useState(target);
  useEffect(() => setActive(target), [target]);
  return [active, setActive] as const;
}

function Detail({ children }: { children: ReactNode }) {
  const reduced = useReducedMotion();
  return (
    <motion.div
      className="cv-detail"
      aria-live="polite"
      initial={reduced ? false : { opacity: 0, y: 7 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: timing.switch }}
    >
      {children}
    </motion.div>
  );
}
const fieldLinks: Partial<Record<Spotlight, string>> = {
  intern: "fwd-sentiment",
  fwd: "fwd-contract",
  mocha: "mocha-docs",
  lychee: "lychee",
  dothi: "dothi",
  sundown: "sundown",
};
function FieldNotesLink({ id }: { id: Spotlight }) {
  const slug = fieldLinks[id];
  if (!slug) return null;
  return (
    <a
      href={"/knowledge#" + slug}
      {...analyticsAttributes("guide_action", id, "field_notes")}
    >
      Field notes <ArrowUpRight size={15} />
    </a>
  );
}
export function CareerPanel() {
  const [item, select] = useSelection(jobs);
  return (
    <Panel id="experience" title="Experience" source="Résumé">
      <div className="cv-frame cv-jobs">
        <div className="cv-rail" role="group" aria-label="Choose a role">
          {jobs.map((job) => (
            <Button
              key={job.id}
              variant="ghost"
              aria-pressed={job === item}
              onClick={() => select(job)}
              {...analyticsAttributes("guide_action", job.id, "career")}
            >
              <span>
                {job.org}
                <small>
                  {job.id === "intern" ? "Internship · " : ""}
                  {job.period}
                </small>
              </span>
              <ChevronRight size={18} />
            </Button>
          ))}
        </div>
        <Detail key={item.id}>
          <small>
            {item.org} · {item.period}
          </small>
          <h3>{item.title}</h3>
          <strong>{item.type}</strong>
          <ul>
            {item.points.map((point) => (
              <li key={point}>{point}</li>
            ))}
          </ul>
          <footer>
            <span>{item.tools}</span>
            <FieldNotesLink id={item.id} />
          </footer>
        </Detail>
      </div>
    </Panel>
  );
}
const leads = [
  {
    id: "mindef",
    title: "Lead developer",
    org: "MINDEF / SAF",
    when: "2023 to 2025",
    icon: Users,
    copy: "I led a team of eight. We digitised over 60% of the unit's paper records and workflows. I reviewed progress with base command each week.",
  },
  {
    id: "sutd",
    title: "President",
    org: "SUTD AI Interest Group",
    when: "March 2026 to March 2027",
    icon: BookOpen,
    copy: "I organise AI and machine learning workshops and events. I also coordinate the group's partnerships.",
  },
  {
    id: "mocha",
    title: "Co-founder and chief technology officer",
    org: "Mocha Docs",
    when: "2023",
    icon: BriefcaseBusiness,
    copy: "I built the document processor and search service. The client acquired Mocha Docs after a three-month pilot.",
  },
  {
    id: "dothi",
    title: "Chief technology officer",
    org: "DoThi AI",
    when: "May 2026",
    icon: Lightbulb,
    copy: "I led the technical design. Our team in Hanoi presented a simulation of how new developments affect traffic.",
  },
  {
    id: "sundown",
    title: "Product research",
    org: "Sundown",
    when: "SUTD",
    icon: Flag,
    copy: "I visited the nursing home and wrote the product requirements for our team of five.",
  },
] as const;
export function LeadershipPanel() {
  const { spotlight } = useGuideLayout();
  const lead = selectFrom(leads, spotlight);
  const [all, expand] = useState(false);
  const list = [lead, ...leads.filter((i) => i !== lead)];
  return (
    <Panel id="leadership" title="Leadership" source="Résumé">
      <div className="cv-leads">
        {list
          .slice(0, all ? list.length : 3)
          .map(({ id, title, org, when, icon: Icon, copy }) => (
            <article className="cv-frame" key={id}>
              <div>
                <Icon size={26} />
                <small>{when}</small>
              </div>
              <h3>{org}</h3>
              <strong>{title}</strong>
              <p>{copy}</p>
            </article>
          ))}
      </div>
      <Button
        variant="ghost"
        className="cv-toggle"
        aria-expanded={all}
        onClick={() => expand(!all)}
      >
        {all ? "Show fewer roles" : "See all five roles"}
        <ChevronRight size={17} />
      </Button>
    </Panel>
  );
}
export function AchievementsPanel() {
  const { spotlight } = useGuideLayout();
  const focus = selectFrom(awards, spotlight);
  return (
    <Panel id="achievements" title="Achievements" source="Résumé">
      <div className="cv-frame cv-awards">
        <div className="cv-prize">
          <Trophy aria-hidden size={61} />
          <h3>{focus.result}</h3>
          <span>{focus.name}</span>
          {focus.note && <p>{focus.note}</p>}
          <small>{focus.date}</small>
        </div>
        <div>
          {awards
            .filter((a) => a !== focus)
            .map((a) => (
              <article key={a.id}>
                <Medal size={24} />
                <div>
                  <h3>{a.name}</h3>
                  {a.note && <small>{a.note}</small>}
                </div>
                <div>
                  <strong>{a.result}</strong>
                  <small>{a.date}</small>
                </div>
              </article>
            ))}
        </div>
      </div>
    </Panel>
  );
}
const schools = [
  {
    id: "sutd",
    icon: GraduationCap,
    school: "Singapore University of Technology and Design",
    when: "Since September 2025",
    degree: "Bachelor of Engineering in Computer Science and Design",
    note: "Expected graduation in 2029",
    subjects:
      "I study algorithms, graph theory and software engineering. I use Python for machine learning.",
  },
  {
    id: "poly",
    icon: School,
    school: "Singapore Polytechnic",
    when: "April 2020 to May 2023",
    degree: "Diploma in Applied AI & Analytics",
    note: "Completed 2023",
    subjects:
      "I studied deep learning and how to deploy models. I also studied data warehousing and full stack development.",
  },
] as const;
export function EducationPanel() {
  const { spotlight } = useGuideLayout();
  return (
    <Panel id="education" title="Education" source="Résumé">
      <div className="cv-schools">
        {(spotlight === "poly" ? [schools[1], schools[0]] : schools).map(
          ({ id, icon: Icon, school, when, degree, note, subjects }) => (
            <article key={id} className="cv-frame">
              <div>
                <Icon size={28} />
                <small>{when}</small>
              </div>
              <h3>{degree}</h3>
              <strong>{school}</strong>
              <p>{subjects}</p>
              <footer>{note}</footer>
            </article>
          ),
        )}
      </div>
    </Panel>
  );
}
export function CasePanel() {
  const { project } = useGuideLayout();
  const [item, select] = useSelection(
    cases,
    project === 1 ? "sundown" : "lychee",
  );
  return (
    <Panel id="case-study" title="Project walkthrough" source="Résumé">
      <div className="cv-frame cv-case">
        <div className="cv-choices" role="group" aria-label="Choose a project">
          {cases.map((c) => (
            <Button
              variant="ghost"
              key={c.id}
              aria-pressed={c === item}
              onClick={() => select(c)}
              {...analyticsAttributes("guide_action", c.id, "case_study")}
            >
              {c.name}
            </Button>
          ))}
        </div>
        <Detail key={item.id}>
          <div className="cv-case-title">
            <div>
              <h3>
                {item.name}
                {item.id === "lychee" && (
                  <PreviewButton
                    repo={selectedWork[0].repo!}
                    name={item.name}
                  />
                )}
              </h3>
              <span>{item.topic}</span>
            </div>
            <div>
              <b>{item.metric}</b>
              {item.unit}
            </div>
          </div>
          <ol>
            {item.steps.map(([name, body], i) => (
              <li key={name}>
                <small>0{i + 1}</small>
                <strong>{name}</strong>
                <p>{body}</p>
              </li>
            ))}
          </ol>
          <footer>
            <span>{item.stack}</span>
            <FieldNotesLink id={item.id} />
          </footer>
        </Detail>
      </div>
    </Panel>
  );
}

export function ArchivePanel() {
  const { intentId } = useGuideLayout();
  return <ArchiveBrowser key={intentId} />;
}
function ArchiveBrowser() {
  const data = useContext(InsightData);
  const websites = useWebsites();
  const [query, search] = useState("");
  const [live, filter] = useState(false);
  const [page, setPage] = useState(0);
  const all = data?.projects ?? [];
  const filtered = all
    .filter(
      (p) =>
        (!live || websites[p.name]) &&
        [p.name, p.language, p.description, ...p.topics]
          .join(" ")
          .toLowerCase()
          .replace(/[-_]/g, " ")
          .includes(query.toLowerCase().trim().replace(/[-_]/g, " ")),
    )
    .sort(
      (a, b) =>
        Number(!!websites[b.name]) - Number(!!websites[a.name]) ||
        a.name.localeCompare(b.name),
    );
  const last = Math.max(0, Math.ceil(filtered.length / 6) - 1);
  const current = Math.min(page, last);
  return (
    <Panel id="archive" title="Project archive">
      <div className="cv-filters">
        <label>
          <Search size={20} />
          <input
            type="search"
            value={query}
            placeholder="Search by name, topic or language"
            aria-label="Filter project archive"
            onChange={(e) => {
              search(e.target.value);
              setPage(0);
            }}
          />
        </label>
        <Button
          aria-pressed={live}
          onClick={() => {
            filter(!live);
            setPage(0);
          }}
        >
          Live sites
        </Button>
      </div>
      <div className="cv-archive">
        {filtered.slice(current * 6, current * 6 + 6).map((p) => (
          <article key={p.name} className="cv-frame">
            <small>
              {[p.language, websites[p.name] ? "Live site" : null]
                .filter(Boolean)
                .join(" · ")}
            </small>
            <h3>
              <a
                href={profile.github + "/" + encodeURIComponent(p.name)}
                {...analyticsAttributes(
                  "outbound_clicked",
                  p.name.toLowerCase(),
                  "archive",
                )}
              >
                {p.name}
                <ArrowUpRight size={17} />
              </a>
              <PreviewButton repo={p.name} />
            </h3>
            {p.description && <p>{p.description}</p>}
          </article>
        ))}
      </div>
      {!filtered.length ? (
        <p role="status">
          {!data
            ? "Loading projects…"
            : !all.length
              ? "The repository list is unavailable."
              : "No projects match your filters."}
        </p>
      ) : (
        <div className="cv-pages">
          <Button disabled={!current} onClick={() => setPage(current - 1)}>
            Previous
          </Button>
          <span aria-live="polite">
            {current * 6 + 1} to {Math.min(current * 6 + 6, filtered.length)} of{" "}
            {filtered.length}
          </span>
          <Button
            disabled={current === last}
            onClick={() => setPage(current + 1)}
          >
            Next
          </Button>
        </div>
      )}
    </Panel>
  );
}
