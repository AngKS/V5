import { analyticsAttributes } from "@/lib/portfolio-analytics";
import { ComicInk } from "./comic-ink";
import { Icon } from "@/components/icon";
import { Discoveries } from "@/components/discoveries";
import { profile } from "@/content/profile";

export function SiteFooter() {
  return (
    <footer id="contact" className="contact section">
      <div className="wrap">
        <h2 className="comic-heading" data-portfolio-view="contact">
          <ComicInk>Contact</ComicInk>{" "}
          <em>
            me<span className="glitch-dot">.</span>
          </em>
        </h2>
        <div className="contact-bottom">
          <p>
            Curious about a project? Have an idea you want to try? I&apos;d love
            to hear about it.
          </p>
          <a
            className="contact-link comic-link"
            href={`mailto:${profile.email}`}
            {...analyticsAttributes("contact_clicked", "email", "contact_cta")}
          >
            <ComicInk>Email me</ComicInk>{" "}
            <span className="contact-arrow">
              <Icon name="arrow-up-right" />
            </span>
          </a>
        </div>
        <div className="footer-links">
          <a
            className="wordmark"
            href="/#home"
            {...analyticsAttributes("navigation_clicked", "home", "footer")}
          >
            ANGKS
            <span>
              <Icon name="starburst" />
            </span>
          </a>
          <nav aria-label="Contact and résumé">
            <a
              href={`mailto:${profile.email}`}
              {...analyticsAttributes("contact_clicked", "email", "footer")}
            >
              Email <Icon name="arrow-up-right" />
            </a>
            <a
              href={profile.linkedin}
              {...analyticsAttributes("outbound_clicked", "linkedin", "footer")}
              target="_blank"
              rel="noreferrer"
            >
              LinkedIn <Icon name="arrow-up-right" />
            </a>
            <a
              href={profile.github}
              {...analyticsAttributes("outbound_clicked", "github", "footer")}
              target="_blank"
              rel="noreferrer"
            >
              GitHub <Icon name="arrow-up-right" />
            </a>
            <a
              href={profile.resume}
              {...analyticsAttributes("resume_clicked", "pdf", "footer")}
            >
              Résumé PDF <Icon name="arrow-up-right" />
            </a>
          </nav>
        </div>
        <Discoveries />
        <div
          hidden
          dangerouslySetInnerHTML={{
            __html: `<!--
  H   H  IIIII  N   N  TTTTT
  H   H    I    NN  N    T
  HHHHH    I    N N N    T
  H   H    I    N  NN    T
  H   H  IIIII  N   N    T

  Visit a page that does not exist to collect a discovery stamp.
-->`,
          }}
        />
      </div>
    </footer>
  );
}
