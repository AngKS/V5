import { ComicInk } from "./comic-ink";
import { experience, profile } from "@/content/profile";
import { Icon } from "./icon";
import "./career-overview.css";

const chapters = [
  {
    company: "GroundCrew.io",
    focus: "Solutions Architect · AI-assisted onboarding and compliance",
    period: "2026 — now",
  },
  {
    company: "Apple",
    focus: "Seasonal Specialist · Customer advising",
    period: "2025 — now",
  },
  {
    company: "Singapore Army",
    focus: "Technical Lead · AWS and workflow digitisation",
    period: "2023 — 2025",
  },
  {
    company: "FWD Insurance",
    focus: "Full Stack Engineer · AI and commerce",
    period: "2022 — 2023",
  },
];

export function CareerOverview() {
  return (
    <div className="career-overview">
      <div className="career-heading">
        <h3 className="comic-heading">
          <ComicInk>Experience</ComicInk>
          <span className="glitch-dot">.</span>
        </h3>
      </div>
      <div className="career-list">
        {chapters.map(({ company, focus, period }) => {
          const roles = experience.filter((role) => role.company === company);
          return (
            <details
              className="career-chapter"
              name="career-chapters"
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
        <a href={profile.linkedin} target="_blank" rel="noreferrer">
          Full history on LinkedIn <Icon name="arrow-up-right" />
        </a>
      </div>
    </div>
  );
}
