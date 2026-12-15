import {
  AdaptivePage,
  AdaptiveVisual,
  AdaptiveIntro,
  AdaptiveSections,
  AdaptiveBio,
} from "@/components/adaptive-page";
import { LivePreview } from "@/components/live-preview";
import { PortfolioGuide } from "@/components/portfolio-guide";
import { analyticsAttributes } from "@/lib/portfolio-analytics";
import { ComicInk } from "@/components/comic-ink";
import { CareerOverview } from "@/components/career-overview";
import { PortfolioWebMCP } from "@/components/portfolio-webmcp";
import type { Metadata } from "next";
import { Suspense } from "react";
import { PagePeel } from "@/components/page-peel";
import { InterestsMarquee } from "@/components/interests-marquee";
import { Icon } from "@/components/icon";
import Image from "next/image";
import { SiteFooter } from "@/components/site-footer";
import { TerminalHatch } from "@/components/terminal-hatch";
import { Header } from "@/components/header";
import { ProjectsCarousel } from "@/components/projects-carousel";
import { WritingList } from "@/components/writing-list";
import { profile } from "@/content/profile";
import { getWriting } from "@/lib/content";
export const revalidate = 3600;
export const metadata: Metadata = { alternates: { canonical: "/" } };

export default function Home() {
  return (
    <>
      <PortfolioWebMCP />
      <a
        className="skip-link"
        href="#main"
        {...analyticsAttributes("navigation_clicked", "main", "skip_link")}
      >
        Skip to content
      </a>
      <div id="home" />
      <AdaptivePage header={<Header />}>
        <section className="intro-hero wrap" aria-labelledby="hero-title">
          <div className="intro-grid">
            <div className="intro-copy">
              <h1
                id="hero-title"
                className="comic-heading"
                data-portfolio-view="hero"
              >
                <ComicInk>KAH SHIN</ComicInk>{" "}
                <span className="intro-name-ending">
                  <ComicInk>ANG</ComicInk>
                  <span className="glitch-dot" aria-hidden="true">
                    .
                  </span>
                </span>
              </h1>
              <AdaptiveIntro>
                <p className="intro-statement">
                  I build AI tools and the infrastructure that runs them.
                </p>
                <p className="intro-description">
                  I’m a Solutions Architect at GroundCrew.io and study Computer
                  Science and Design at SUTD.
                </p>
                <div className="intro-actions">
                  <a
                    className="intro-primary"
                    href="#portfolio"
                    {...analyticsAttributes(
                      "navigation_clicked",
                      "selected_work",
                      "hero",
                    )}
                  >
                    Selected work{" "}
                    <span aria-hidden="true">
                      <Icon name="arrow-down" />
                    </span>
                  </a>
                  <a
                    className="intro-secondary"
                    href={profile.resume}
                    {...analyticsAttributes("resume_clicked", "pdf", "hero")}
                  >
                    Résumé (PDF){" "}
                    <span aria-hidden="true">
                      <Icon name="arrow-up-right" />
                    </span>
                  </a>
                </div>
              </AdaptiveIntro>
              <PortfolioGuide />
            </div>
            <AdaptiveVisual>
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
                    sizes="(max-width: 700px) 365px, (max-width: 1200px) 60vw, 700px"
                    preload
                  />
                </div>
              </figure>
            </AdaptiveVisual>
          </div>
        </section>
        <InterestsMarquee />
        <AdaptiveSections
          career={<CareerOverview />}
          work={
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
                <LivePreview />
                <ProjectsCarousel />
                <a
                  className="text-link project-github-link"
                  href={`${profile.github}?tab=repositories`}
                  {...analyticsAttributes(
                    "outbound_clicked",
                    "github",
                    "portfolio",
                  )}
                >
                  View all repositories on GitHub <Icon name="arrow-up-right" />
                </a>
              </div>
            </section>
          }
          about={
            <section id="about" className="about section">
              <div className="wrap">
                <AdaptiveBio career={<CareerOverview />}>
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
                        I’m interested in how computer vision models reach a
                        prediction and how to make that reasoning easier to
                        understand. On the infrastructure side, I’ve led an AWS
                        migration for logistics workflows and now design client
                        onboarding and document workflows at GroundCrew.io.
                      </p>
                      <p className="body-copy">
                        At SUTD, I study Computer Science and Design (expected
                        2029) and lead the AI Interest Group.
                      </p>
                      <a
                        className="text-link"
                        href={profile.resume}
                        {...analyticsAttributes(
                          "resume_clicked",
                          "pdf",
                          "about",
                        )}
                      >
                        Résumé (PDF) <Icon name="arrow-up-right" />
                      </a>
                    </div>
                  </div>
                </AdaptiveBio>
              </div>
              <PagePeel />
            </section>
          }
          writing={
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
          }
        />
      </AdaptivePage>
      <SiteFooter />
      <TerminalHatch />
    </>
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
