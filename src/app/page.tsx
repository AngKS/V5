import {
  WorkSection,
  AboutSection,
  WritingSection,
} from "@/components/portfolio-sections";
import { PreviewProvider } from "@/components/live-preview";
import { PlaygroundLink } from "@/components/playground-link";
import { analyticsAttributes } from "@/lib/portfolio-analytics";
import { ComicInk } from "@/components/comic-ink";
import { CareerOverview } from "@/components/career-overview";
import { PortfolioWebMCP } from "@/components/portfolio-webmcp";
import type { Metadata } from "next";
import { PagePeel } from "@/components/page-peel";
import { InterestsMarquee } from "@/components/interests-marquee";
import { Icon } from "@/components/icon";
import Image from "next/image";
import { SiteFooter } from "@/components/site-footer";
import { TerminalHatch } from "@/components/terminal-hatch";
import { Header } from "@/components/header";
import { profile } from "@/content/profile";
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
      <Header />
      <PreviewProvider view={-1}>
        <main id="main" tabIndex={-1}>
          <section className="intro-hero wrap" aria-labelledby="hero-title">
            <div className="intro-grid">
              <div className="intro-copy">
                <h1
                  id="hero-title"
                  className="comic-heading"
                  data-portfolio-view="hero"
                >
                  <ComicInk>Kah Shin</ComicInk>{" "}
                  <span className="intro-name-ending">
                    <ComicInk>Ang</ComicInk>
                    <span className="glitch-dot" aria-hidden="true">
                      .
                    </span>
                  </span>
                </h1>

                <p className="intro-statement">
                  I build AI tools and the infrastructure they run on.
                </p>
                <p className="intro-description">
                  I&apos;m a solutions architect at GroundCrew.io and a Computer
                  Science and Design student at SUTD.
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
                    Résumé PDF{" "}
                    <span aria-hidden="true">
                      <Icon name="arrow-up-right" />
                    </span>
                  </a>
                </div>

                <PlaygroundLink />
              </div>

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
            </div>
          </section>
          <InterestsMarquee />
          <WorkSection />
          <AboutSection peel={<PagePeel />}>
            <CareerOverview />
          </AboutSection>
          <WritingSection />
        </main>
      </PreviewProvider>
      <SiteFooter />
      <TerminalHatch />
    </>
  );
}
