"use client";

import { useRef } from "react";
import { motion, useReducedMotion, useScroll } from "motion/react";
import { ArrowUpRight, List } from "lucide-react";
import { Item } from "@radix-ui/react-dropdown-menu";
import { noteById } from "@/content/knowledge";
import { profile } from "@/content/profile";
import { jobs, cases, skillAreas } from "@/lib/resume-stories";
import { isFieldPanel, blocks, type Block, type View } from "@/lib/view-plan";
import { analyticsAttributes } from "@/lib/portfolio-analytics";
import { Button } from "./ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuTrigger,
} from "./ui/dropdown-menu";
import { timing } from "./motion";

// The art, destinations and default headlines always come from the portfolio.
// Only the selection and sequence come from the A2UI surface.
const stories = {
  Benchmarks: ["Benchmarks", "benchmarks", "Benchmarks", "experiment"],
  Implementation: [
    "Implementation",
    "implementation",
    "How it works",
    "create",
  ],
  Lessons: ["Lessons", "lessons", "What I learnt", "collaborate"],
  Sources: ["Sources", "sources", "Sources", "focus"],
  Contributions: [
    "Contributions",
    "contributions",
    "A year on GitHub",
    "create",
  ],
  Recent: ["Recent activity", "recent", "Recent work on GitHub", "experiment"],
  Languages: ["Repositories", "languages", "Languages on GitHub", "create"],
  Metrics: ["Key figures", "metrics", "Project results", "collaborate"],
  Leadership: ["Leadership", "leadership", "Leading a team", "collaborate"],
  Achievements: [
    "Achievements",
    "achievements",
    "Awards and nominations",
    "experiment",
  ],
  Skills: ["Technical skills", "skills", "Technical skills", "create"],
  Education: ["Education", "education", "Education", "observe"],
  CaseStudy: [
    "Project walkthrough",
    "case-study",
    "How it works",
    "experiment",
  ],
  Archive: ["Project archive", "archive", "Project archive", "create"],
  Career: ["Experience", "experience", "Work experience", "observe"],
  Work: ["Selected work", "portfolio", "Selected projects", "experiment"],
  Writing: ["Writing", "writing", "Articles by Kah Shin", "focus"],
  Bio: ["About", "about", "Meet Kah Shin", "observe"],
  Evidence: ["Results", "results", "Project results", "collaborate"],
  Repos: ["GitHub projects", "projects", "GitHub projects", "create"],
} as const satisfies Record<Block, [string, string, string, string]>;

export function sectionLabel(block: Block) {
  return stories[block][0];
}

export function Contents({
  view,
  disabled,
}: {
  view: View;
  disabled?: boolean;
}) {
  const { scrollYProgress } = useScroll();
  const destination = useRef<string | null>(null);
  return (
    <>
      <motion.div
        className="reading-progress"
        aria-hidden
        style={{ scaleX: scrollYProgress }}
      />
      <DropdownMenu modal={false}>
        <DropdownMenuTrigger asChild>
          <Button
            variant="ghost"
            className="contents-trigger"
            aria-label="Contents"
            disabled={disabled}
          >
            <List />
            <span>Contents</span>
          </Button>
        </DropdownMenuTrigger>
        <DropdownMenuContent
          align="start"
          className="edition-contents"
          collisionPadding={12}
          onCloseAutoFocus={(event) => {
            const id = destination.current;
            destination.current = null;
            if (!id) return;
            const section = document
              .getElementById(id)
              ?.closest<HTMLElement>("[data-section]");
            if (section) {
              event.preventDefault();
              section.focus({ preventScroll: true });
            }
          }}
        >
          {blocks(view).map((name, i) => {
            const [label, id] = stories[name];
            return (
              <Item
                key={name}
                onSelect={() => {
                  destination.current = id;
                }}
                asChild
              >
                <a
                  href={"#" + id}
                  {...analyticsAttributes("guide_action", id, "contents")}
                >
                  <span aria-hidden>{String(i + 1).padStart(2, "0")}</span>
                  {label}
                </a>
              </Item>
            );
          })}
          <Item asChild>
            <a
              href="/knowledge"
              {...analyticsAttributes("guide_action", "knowledge", "contents")}
            >
              Field notes <ArrowUpRight size={16} />
            </a>
          </Item>
          <Item asChild>
            <a
              href={profile.resume}
              {...analyticsAttributes("resume_clicked", "pdf", "contents")}
            >
              Résumé <ArrowUpRight size={16} />
            </a>
          </Item>
        </DropdownMenuContent>
      </DropdownMenu>
    </>
  );
}

function Panel({ scene }: { scene: string }) {
  return (
    <div className={"scene scene-" + scene} aria-hidden="true">
      <img src={"/comics/" + scene + ".webp"} alt="" decoding="async" />
    </div>
  );
}

export function CoverArt() {
  return (
    <div className="cover-art">
      <Panel scene="focus" />
      <Panel scene="collaborate" />
      <Panel scene="experiment" />
      <span className="nameplate">Kah Shin Ang</span>
      <svg className="cover-flash" viewBox="0 0 100 104" aria-hidden>
        <path
          d="M47 5 55 41 88 27 65 53 96 64 62 66 73 98 47 73 28 97 35 67 3 77 27 54 6 33 37 41Z"
          stroke="currentColor"
          fill="var(--yellow)"
          strokeWidth="3"
        />
      </svg>
    </div>
  );
}

export function AgreementArt() {
  return (
    <div className="agreement-art" aria-hidden>
      <Panel scene="create" />
      <Panel scene="collaborate" />
    </div>
  );
}

function headline(view: View, first: Block, question: string) {
  if (question.endsWith("?") && question.length <= 64) return question;
  if (view.spotlight) {
    const job = jobs.find((j) => j.id === view.spotlight);
    if (first === "Career" && job)
      return job.id === "intern" ? "Internship at FWD" : "At " + job.org;
    const project = cases.find((p) => p.id === view.spotlight);
    if (first === "CaseStudy" && project) return "Inside " + project.name;
    const skill = skillAreas.find((s) => s.id === view.spotlight);
    if (first === "Skills" && skill) return skill.heading;
  }
  if (isFieldPanel(first)) {
    const notes = view.matches?.map(noteById);
    if (new Set(notes?.filter((n) => n?.panel).map((n) => n?.subject)).size > 1)
      return "Field notes";
    const note = notes?.find((n) => n?.panel === first);
    if (note) return note.subject;
  }
  if (first === "Sources" && view.matches?.length) {
    const note = noteById(view.matches[0]);
    if (note) return note.subject;
    const repos = view.matches.filter((id) => id.startsWith("repo."));
    if (!repos.length) return "Résumé";
    if (repos.length === view.matches.length)
      return repos.length === 1 ? "Repository details" : "Project comparison";
  }
  if (first === "Evidence" && view.project === 2)
    return "The Mocha Docs acquisition";
  if (first === "Languages" && view.starred) return "Most starred repositories";
  return stories[first][2];
}

export function LeadStory({
  view,
  reply,
  question,
}: {
  view: View;
  reply: string;
  question: string;
}) {
  const first = blocks(view)[0];
  const title = headline(view, first, question);
  const reduced = useReducedMotion();
  const scene = stories[first][3];
  return (
    <div className="play-answer">
      <div className="story-copy" aria-live="polite" aria-atomic="true">
        <motion.div
          key={reply + title}
          initial={reduced ? false : { opacity: 0, y: 8 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: timing.switch }}
        >
          <h1 data-long={title.length > 32}>
            {title.endsWith("?") ? title.slice(0, -1) : title}
            <span>{title.endsWith("?") ? "?" : "."}</span>
          </h1>
          <p className="lede">{reply}</p>
        </motion.div>
      </div>
      <div className="lead-art">
        <Panel scene={scene} />
        <span className="nameplate">Kah Shin Ang</span>
      </div>
    </div>
  );
}
