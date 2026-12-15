import type { ReactNode } from "react";
import { analyticsAttributes } from "@/lib/portfolio-analytics";
import { ComicInk } from "@/components/comic-ink";
import { Suspense } from "react";
import { Icon } from "@/components/icon";
import { ProjectsCarousel } from "@/components/projects-carousel";
import { WritingList } from "@/components/writing-list";
import { profile } from "@/content/profile";
import { getWriting } from "@/lib/content";
export function WorkSection() {
  return (
    <section
      id="portfolio"
      className="portfolio section"
      aria-labelledby="portfolio-title"
    >
      <div className="wrap">
        <div className="section-heading">
          <h2
            id="portfolio-title"
            className="comic-heading"
            data-portfolio-view="selected_work"
          >
            <ComicInk>Selected work</ComicInk>
            <span className="glitch-dot" aria-hidden="true">
              .
            </span>
          </h2>
        </div>
        <ProjectsCarousel />
        <a
          className="text-link project-github-link"
          href={`${profile.github}?tab=repositories`}
          {...analyticsAttributes("outbound_clicked", "github", "portfolio")}
        >
          View all repositories on GitHub <Icon name="arrow-up-right" />
        </a>
      </div>
    </section>
  );
}
export function AboutSection({
  children,
  peel,
}: {
  children?: ReactNode;
  peel?: ReactNode;
}) {
  return (
    <section id="about" className="about section">
      <div className="wrap">
        <div className="about-grid">
          <div className="about-title">
            <h2 className="comic-heading" data-portfolio-view="about">
              <ComicInk>A LITTLE</ComicInk>
              <br />
              <ComicInk>CONTEXT</ComicInk>
              <span className="accent glitch-dot">.</span>
            </h2>
          </div>
          <div>
            <p className="body-copy">
              I’m interested in how computer vision models reach a prediction
              and how to make that reasoning easier to understand. On the
              infrastructure side, I’ve led an AWS migration for logistics
              workflows and now design client onboarding and document workflows
              at GroundCrew.io.
            </p>
            <p className="body-copy">
              At SUTD, I study Computer Science and Design (expected 2029) and
              lead the AI Interest Group.
            </p>
            <a
              className="text-link"
              href={profile.resume}
              {...analyticsAttributes("resume_clicked", "pdf", "about")}
            >
              Résumé (PDF) <Icon name="arrow-up-right" />
            </a>
          </div>
        </div>
        {children}
      </div>
      {peel}
    </section>
  );
}
export function WritingSection() {
  return (
    <section
      id="writing"
      className="writing section"
      aria-labelledby="writing-title"
    >
      <div className="wrap">
        <div className="writing-grid">
          <h2
            id="writing-title"
            className="comic-heading"
            data-portfolio-view="writing"
          >
            <ComicInk>Writing</ComicInk>
            <span className="glitch-dot" aria-hidden="true">
              .
            </span>
          </h2>
        </div>
        <Suspense>
          <WritingFeed />
        </Suspense>
      </div>
    </section>
  );
}
async function WritingFeed() {
  const { articles, url } = await getWriting();

  if (articles.length > 0) return <WritingList articles={articles} />;
  if (!url) return null;

  return (
    <a
      className="text-link"
      href={url}
      target="_blank"
      rel="noreferrer"
      {...analyticsAttributes("outbound_clicked", "medium_profile", "writing")}
    >
      READ ON MEDIUM <Icon name="arrow-up-right" />
    </a>
  );
}
