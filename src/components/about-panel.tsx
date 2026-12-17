"use client";

import Image from "next/image";
import {
  ArrowUpRight,
  BookOpen,
  BriefcaseBusiness,
  CodeXml,
  Compass,
  GraduationCap,
  Users,
} from "lucide-react";
import { motion, useReducedMotion } from "motion/react";
import { biography, profile, selectedWork } from "@/content/profile";
import { useBreachMode } from "@/lib/breach-mode";
import { routes } from "@/lib/guide";
import { analyticsAttributes } from "@/lib/portfolio-analytics";
import { sources, urlFor, type Source } from "@/lib/view-plan";
import { ComicArt } from "./art";
import { useGuideLayout } from "./guide-layout";
import { PreviewButton } from "./live-preview";
import { timing } from "./motion";
import { Panel } from "./portfolio-metrics";
import { Button } from "./ui/button";
import styles from "./about-panel.module.css";

function Portrait() {
  const breached = useBreachMode();
  return (
    <figure className={styles.portrait}>
      <Image
        src={breached ? "/face-cyber.png" : "/face.png"}
        alt=""
        width={1460}
        height={1099}
        sizes="(max-width: 600px) 320px, 500px"
      />
      <figcaption className="nameplate">Kah Shin Ang</figcaption>
    </figure>
  );
}

const topics = [
  "A Chrome assistant",
  "Bluetooth location tracking",
  "Keyword and semantic search",
];
const results = ["Chrome Web Store", "Under 3 seconds", "3 months"];

function ProjectNotes({ business }: { business: boolean }) {
  const { project, pick } = useGuideLayout();
  const reduced = useReducedMotion();
  return (
    <>
      <div
        className={styles.selector}
        role="group"
        aria-label="Choose a featured project"
      >
        {(business ? [2, 1, 0] : [0, 1, 2]).map((i) => (
          <Button
            key={i}
            type="button"
            variant="ghost"
            aria-pressed={project === i}
            onClick={() => pick(i)}
            {...analyticsAttributes(
              "guide_action",
              selectedWork[i].id,
              business ? "outcomes" : "build",
            )}
          >
            {selectedWork[i].name}
          </Button>
        ))}
      </div>
      <div className={styles.details} aria-live="polite" aria-atomic="true">
        {selectedWork.map((item, i) => (
          <motion.div
            key={item.id}
            aria-hidden={i !== project}
            inert={i !== project}
            initial={false}
            animate={{
              opacity: i === project ? 1 : 0,
              y: i === project ? 0 : 5,
            }}
            transition={{ duration: reduced ? 0 : timing.switch }}
          >
            <h4>
              {business ? results[i] : topics[i]}
              {item.repo && <PreviewButton repo={item.repo} name={item.name} />}
            </h4>
            <p>
              {business
                ? item.description + " " + item.outcome
                : item.contribution}
            </p>
          </motion.div>
        ))}
      </div>
    </>
  );
}

const roles = [
  [BriefcaseBusiness, "GroundCrew.io", "Solutions architect"],
  [Users, "Singapore Army", "Technical lead"],
  [GraduationCap, "SUTD", "Computer Science and Design"],
] as const;
const explore = [
  [BookOpen, "Read my writing", "#writing"],
  [CodeXml, "How I built this site", "/engine"],
  [Compass, "My projects", "#portfolio"],
] as const;

function Repository({ source }: { source: Source }) {
  return (
    <div className={styles.details}>
      <h4>
        {source.name} <PreviewButton repo={source.repo} name={source.name} />
      </h4>
      <p>
        {source.summary} {source.detail}
      </p>
    </div>
  );
}

function ProfileNotes() {
  const { layout, project, focus } = useGuideLayout();
  const route = routes[layout];
  const repo = sources[focus];
  const business = layout === 2;
  const title = repo
    ? repo.area
    : [
        "Work and study",
        "How I built it",
        "Client results",
        "Writing and projects",
      ][layout];
  const art = repo
    ? focus === 0
      ? "sound"
      : "system"
    : layout === 1 && project !== 0
      ? "system"
      : "hero";
  return (
    <aside className={styles.notes} aria-label={title}>
      <div className={styles.banner}>
        <h3>{title}</h3>
        <span aria-hidden="true">
          <ComicArt kind={art} />
        </span>
      </div>
      {repo ? (
        <Repository source={repo} />
      ) : layout === 0 ? (
        <dl className={styles.roles}>
          {roles.map(([Icon, org, role]) => (
            <div key={org}>
              <dt>
                <Icon size={19} aria-hidden />
                {org}
              </dt>
              <dd>{role}</dd>
            </div>
          ))}
        </dl>
      ) : layout === 3 ? (
        <nav className={styles.explore} aria-label="Explore the portfolio">
          {explore.map(([Icon, label, href]) => (
            <a
              key={href}
              href={href}
              {...analyticsAttributes("guide_action", href.slice(1), "explore")}
            >
              <Icon size={22} aria-hidden />
              {label}
              <ArrowUpRight size={18} aria-hidden />
            </a>
          ))}
        </nav>
      ) : (
        <ProjectNotes business={business} />
      )}
      {repo ? (
        <div className={styles.actions}>
          <a
            href="#projects"
            {...analyticsAttributes("guide_action", "project_detail", "hero")}
          >
            View project <ArrowUpRight />
          </a>
          <a
            href={urlFor(repo)}
            {...analyticsAttributes(
              "outbound_clicked",
              repo.repo.toLowerCase(),
              "about",
            )}
          >
            GitHub <ArrowUpRight />
          </a>
        </div>
      ) : (
        layout !== 3 && (
          <div className={styles.actions}>
            {route.links.map(
              ([label, href]) =>
                href !== profile.resume && (
                  <a
                    key={href}
                    href={href}
                    {...analyticsAttributes(
                      "guide_action",
                      href.slice(1),
                      route.name,
                    )}
                  >
                    {label} <ArrowUpRight />
                  </a>
                ),
            )}
            {layout === 1 && (
              <a
                href={profile.github}
                {...analyticsAttributes("guide_action", "github", route.name)}
              >
                GitHub <ArrowUpRight />
              </a>
            )}
            {business && (
              <a
                href="#results"
                {...analyticsAttributes(
                  "guide_action",
                  selectedWork[project].id,
                  "illustration",
                )}
              >
                See results <ArrowUpRight />
              </a>
            )}
          </div>
        )
      )}
    </aside>
  );
}

export function AboutPanel() {
  return (
    <Panel
      id="about"
      title="About me"
      source={
        <a
          href={profile.resume}
          {...analyticsAttributes("resume_clicked", "pdf", "about")}
        >
          Résumé PDF <ArrowUpRight size={17} />
        </a>
      }
    >
      <div className={styles.spread}>
        <div className={styles.story}>
          <Portrait />
          <div className={styles.copy}>
            <p className={styles.lead}>{biography.lead}</p>
            <p>{biography.research}</p>
            <p>{biography.work}</p>
            <p>{biography.study}</p>
          </div>
        </div>
        <ProfileNotes />
      </div>
    </Panel>
  );
}
