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
              <ComicInk>About</ComicInk>
              <br />
              <ComicInk>me</ComicInk>
              <span className="accent glitch-dot">.</span>
            </h2>
          </div>
          <div>
            <p className="body-copy">
              I study how computer vision models make predictions. In an
              experiment on Parkinson&apos;s disease, I used heatmaps to see
              which parts of a hand-drawn spiral affected the result.
            </p>
            <p className="body-copy">
              I led a move to Amazon Web Services for an Army logistics team. At
              GroundCrew.io, I design how clients sign up and submit documents.
            </p>
            <p className="body-copy">
              I lead the AI Interest Group at the Singapore University of
              Technology and Design. I expect to graduate in 2029.
            </p>
            <a
              className="text-link"
              href={profile.resume}
              {...analyticsAttributes("resume_clicked", "pdf", "about")}
            >
              Résumé PDF <Icon name="arrow-up-right" />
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
      Read on Medium <Icon name="arrow-up-right" />
    </a>
  );
}
