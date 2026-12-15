import { ComicInk } from "@/components/comic-ink";
import { CareerOverview } from "@/components/career-overview";
import { PortfolioWebMCP } from "@/components/portfolio-webmcp";
import type { Metadata } from "next";
import { Suspense } from "react";
import { unstable_rethrow } from "next/navigation";
import { PagePeel } from "@/components/page-peel";
import { InterestsMarquee } from "@/components/interests-marquee";
import { Icon } from "@/components/icon";
import Image from "next/image";
import { SiteFooter } from "@/components/site-footer";
import { TerminalHatch } from "@/components/terminal-hatch";
import { Header } from "@/components/header";
import { ProjectsCarousel } from "@/components/projects-carousel";
import { WritingCarousel } from "@/components/writing-carousel";
import { profile, selectedWork } from "@/content/profile";
import { getWriting } from "@/lib/content";
import { getRankedProjects, paginateProjects } from "@/lib/projects";
export const revalidate = 3600;
export const metadata: Metadata = { alternates: { canonical: "/" } };

export default function Home() {
  return (
    <>
      <PortfolioWebMCP />
      <a className="skip-link" href="#main">
        Skip to content
      </a>
      <div id="home" />
      <Header />
      <main id="main">
        <section className="intro-hero wrap" aria-labelledby="hero-title">
          <div className="intro-grid">
            <figure className="portrait-panel">
              <div className="portrait-stage">
                <span className="portrait-star" aria-hidden="true">
                  <Icon name="starburst" />
                </span>
                <Image
                  className="intro-portrait"
                  src="/face.png"
                  alt="Illustrated portrait of Kah Shin wearing glasses and a hoodie"
                  width={1460}
                  height={1099}
                  sizes="(max-width: 700px) 115vw, (max-width: 1200px) 60vw, 700px"
                  preload
                />
              </div>
            </figure>
            <div className="intro-copy">
              <p className="intro-greeting">Hey, I’m</p>
              <h1 id="hero-title" className="comic-heading">
                <ComicInk>KAH SHIN</ComicInk>
                <span className="glitch-dot">.</span>
              </h1>
              <p className="intro-statement">
                Curious about intelligence.
                <br />
                Serious about building things.
              </p>
              <p className="intro-description">
                I explore computer vision, explainable AI, and the
                infrastructure that brings ideas to life.
              </p>
              <div className="intro-actions">
                <a className="intro-primary" href="#portfolio">
                  EXPLORE MY WORK{" "}
                  <span aria-hidden="true">
                    <Icon name="arrow-up-right" />
                  </span>
                </a>
                <a className="intro-secondary" href="#about">
                  A LITTLE ABOUT ME{" "}
                  <span aria-hidden="true">
                    <Icon name="arrow-down" />
                  </span>
                </a>
              </div>
            </div>
          </div>
        </section>
        <InterestsMarquee />
        <section
          id="portfolio"
          className="portfolio section"
          aria-labelledby="portfolio-title"
        >
          <div className="wrap">
            <div className="section-heading">
              <h2 id="portfolio-title" className="comic-heading">
                <ComicInk>Selected work</ComicInk>
                <span className="glitch-dot" aria-hidden="true">
                  .
                </span>
              </h2>
            </div>
            <div className="project-grid">
              {selectedWork.map(
                ({ name, description, contribution, outcome, link }) => (
                  <article className="project project-body" key={name}>
                    <h3>{name}</h3>
                    <p>{description}</p>
                    <p>{contribution}</p>
                    <div className="project-footer">
                      <p>{outcome}</p>
                      {link && <a href={link.href}>{link.label}</a>}
                    </div>
                  </article>
                ),
              )}
            </div>
            <details className="project-archive">
              <summary>GitHub archive</summary>
              <Suspense>
                <ProjectsFeed />
              </Suspense>
              <a
                className="text-link"
                href={`${profile.github}?tab=repositories`}
              >
                View all repositories on GitHub <Icon name="arrow-up-right" />
              </a>
            </details>
          </div>
        </section>
        <section id="about" className="about section">
          <div className="wrap">
            <div className="about-grid">
              <div className="about-title">
                <h2 className="comic-heading">
                  <ComicInk>A LITTLE</ComicInk>
                  <br />
                  <ComicInk>CONTEXT</ComicInk>
                  <span className="accent glitch-dot">.</span>
                </h2>
              </div>
              <div>
                <p className="editorial">
                  Part AI enthusiast.
                  <br />
                  Part infrastructure nerd.
                  <br />
                  <em>Always asking why.</em>
                </p>
                <p className="body-copy">
                  My background in AI has led me deep into computer vision and
                  explainable AI. I’m interested in what a model sees, how it
                  arrives at a prediction, and how we can make that behaviour
                  easier to understand.
                </p>
                <p className="body-copy">
                  Alongside that is a longstanding passion for infrastructure
                  engineering: the systems, services, and thoughtful details
                  that help an idea work in the real world.
                </p>
                <a
                  className="text-link"
                  href={profile.resume}
                  target="_blank"
                  rel="noreferrer"
                >
                  THE FULL STORY / RESUME <Icon name="arrow-up-right" />
                </a>
              </div>
            </div>
            <CareerOverview />
          </div>
          <PagePeel />
        </section>
        <section
          id="writing"
          className="writing wrap section"
          aria-labelledby="writing-title"
        >
          <div className="writing-grid">
            <h2 id="writing-title" className="comic-heading">
              <ComicInk>THINKING</ComicInk>
              <br />
              <ComicInk>OUT LOUD</ComicInk>
              <span className="comic-exclamation">!</span>
            </h2>
          </div>
          <Suspense>
            <WritingFeed />
          </Suspense>
        </section>
        <SiteFooter />
      </main>
      <TerminalHatch />
    </>
  );
}

async function ProjectsFeed() {
  const initialData = await getRankedProjects()
    .then((projects) => paginateProjects(projects, 0, 3))
    .catch((error: unknown) => {
      unstable_rethrow(error);
      console.warn(
        "Initial projects unavailable:",
        error instanceof Error ? error.message : "Unknown error",
      );
      return null;
    });

  return <ProjectsCarousel initialData={initialData} />;
}

async function WritingFeed() {
  const { articles, url } = await getWriting();

  if (articles.length > 0) return <WritingCarousel articles={articles} />;
  if (!url) return null;

  return (
    <a className="text-link" href={url} target="_blank" rel="noreferrer">
      READ ON MEDIUM <Icon name="arrow-up-right" />
    </a>
  );
}
