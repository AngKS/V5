import { analyticsAttributes } from "@/lib/portfolio-analytics";
import { ComicInk } from "./comic-ink";
import { experience, profile } from "@/content/profile";
import { Icon } from "./icon";
import "./career-overview.css";

const chapters = [
  {
    id: "groundcrew",
    company: "GroundCrew.io",
    focus: "Solutions architect · Client onboarding and compliance",
    period: "Since 2026",
  },
  {
    id: "apple",
    company: "Apple",
    focus: "Seasonal specialist · Product advice",
    period: "Since 2025",
  },
  {
    id: "army",
    company: "Singapore Army",
    focus: "Technical lead · Cloud infrastructure and digital forms",
    period: "2023 to 2025",
  },
  {
    id: "fwd",
    company: "FWD Insurance",
    focus: "Full stack engineer · AI and commerce",
    period: "2022 to 2023",
  },
];

export function CareerOverview() {
  return (
    <div id="experience" className="career-overview">
      <div className="career-heading">
        <h3 className="comic-heading" data-portfolio-view="experience">
          <ComicInk>Experience</ComicInk>
          <span className="glitch-dot">.</span>
        </h3>
      </div>
      <div className="career-list">
        {chapters.map(({ id, company, focus, period }) => {
          const roles = experience.filter((role) => role.company === company);
          return (
            <details
              className="career-chapter"
              name="career-chapters"
              data-portfolio-disclosure={id}
              key={company}
            >
              <summary>
                <span className="career-company">{company}</span>
                <span className="career-focus">{focus}</span>
                <span className="career-period">{period}</span>
                <span className="career-expand" aria-hidden="true">
                  <span />
                  <span />
                </span>
              </summary>
              <div className="career-roles">
                {roles.map((role) => (
                  <article
                    className="career-role"
                    key={`${role.role}-${role.dates}`}
                  >
                    <p className="career-date">
                      {role.dates}
                      {role.current && (
                        <span className="career-current">Current</span>
                      )}
                    </p>
                    <div>
                      <h4>{role.role}</h4>
                      <p>{role.description}</p>
                    </div>
                  </article>
                ))}
              </div>
            </details>
          );
        })}
      </div>
      <div className="career-footer">
        <a
          href={profile.linkedin}
          {...analyticsAttributes("outbound_clicked", "linkedin", "experience")}
          target="_blank"
          rel="noreferrer"
        >
          Full history on LinkedIn <Icon name="arrow-up-right" />
        </a>
      </div>
    </div>
  );
}
