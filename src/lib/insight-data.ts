import { fieldNotes } from "../content/knowledge";
import { resumeDocument } from "../content/resume";
import { terminalSources } from "../content/terminal-sources";
import { sources } from "./view-plan";

export type Repository = {
  name: string;
  language: string | null;
  stars: number;
  topics: string[];
  description: string;
};
export type Fact = {
  id: string;
  title: string;
  detail: string;
  text: string;
  type: "Résumé" | "GitHub" | "Field note";
};
export type Month = { month: string; count: number; active: number };
export type Activity = {
  from: string;
  to: string;
  total: number;
  active: number;
  months: Month[];
};
export type Insights = {
  facts: Fact[];
  projects: Repository[];
  activity: Activity | null;
  recent: Recent[] | null;
};

export type Recent = {
  repo: string;
  pushes: number;
  pullRequests: number;
  latest: string;
};
// Only aggregates from the public feed. The same PR can trigger several events.
export function recentWork(events: unknown): Recent[] | null {
  if (!Array.isArray(events)) return null;
  const grouped = new Map<string, Recent>();
  for (const event of events.slice(0, 100)) {
    const name = event?.repo?.name;
    if (
      event?.public !== true ||
      event.actor?.login?.toLowerCase() !== "angks" ||
      !["PushEvent", "PullRequestEvent"].includes(event.type) ||
      typeof name !== "string" ||
      !/^[\w-]{1,39}\/(?!\.{1,2}$)[\w.-]{1,100}$/.test(name) ||
      !/^\d{4}-\d\d-\d\dT/.test(event.created_at) ||
      !Number.isFinite(Date.parse(event.created_at))
    )
      continue;
    const day = event.created_at.slice(0, 10);
    const row = grouped.get(name) ?? {
      repo: name,
      pushes: 0,
      pullRequests: 0,
      latest: day,
    };
    if (day > row.latest) row.latest = day;
    if (event.type === "PushEvent") row.pushes++;
    else row.pullRequests++;
    grouped.set(name, row);
  }
  return [...grouped.values()].sort(
    (a, b) =>
      b.pushes + b.pullRequests - a.pushes - a.pullRequests ||
      b.latest.localeCompare(a.latest),
  );
}

// Index each bullet under its own job or project, including the technology line
// so a stack query can retrieve the work behind it. Keep verbatim PDF excerpts.
export function resumeFacts() {
  const facts: Fact[] = [];
  function add(title: string, detail: string, text: string) {
    facts.push({
      id: "cv." + facts.length,
      type: "Résumé",
      title,
      detail,
      text: text.replace(/\s+/g, " ").trim(),
    });
  }
  const sections = resumeDocument.text.split(
    /^(PROFESSIONAL SUMMARY|EDUCATION|RELEVANT EXPERIENCE|RELEVANT PROJECTS|ACHIEVEMENTS & COMPETITIONS|TECHNICAL SKILLS)\n/gm,
  );
  for (let i = 1; i < sections.length; i += 2) {
    const body = sections[i + 1].trim();
    if (sections[i] === "PROFESSIONAL SUMMARY") {
      add("Professional summary", "", body);
    } else if (sections[i] === "TECHNICAL SKILLS") {
      for (const row of body.split(/\n(?=[A-Za-z &/]+: )/)) {
        const split = row.indexOf(": ");
        add(row.slice(0, split), "Skills", row.slice(split + 2));
      }
    } else if (sections[i] === "ACHIEVEMENTS & COMPETITIONS") {
      for (const entry of body.split(/^\s*• /m).filter(Boolean))
        add("Achievements and competitions", "", entry);
    } else {
      for (const section of body.split(/\n\n+/)) {
        const [heading, ...entries] = section.split(/^• /m);
        const [name, ...stack] = heading.trim().split("\n");
        const [role, organization] = name.split(" | ");
        const [company, dates] = (organization ?? "").split(
          /\s{2,}|\s(?=(?:Sept|Apr|Mar|Oct|Nov|Jul|Aug) \d{4} – )/,
        );
        const project = sections[i] === "RELEVANT PROJECTS";
        for (const bullet of entries)
          add(
            project ? role.split(" – ")[0] : company || role,
            [project ? role.split(" – ")[1] : role, dates, ...stack]
              .filter(Boolean)
              .join(" · "),
            bullet,
          );
      }
    }
  }
  return facts;
}

export function publicFacts(projects: Repository[]) {
  const facts = resumeFacts();
  for (const note of fieldNotes) {
    facts.push({
      id: "note." + note.slug,
      type: "Field note",
      title: note.subject + " · " + note.title,
      detail: note.kind,
      text: note.summary + " " + note.detail,
    });
  }
  const readmes = new Map(
    terminalSources.github.map((item) => [
      item.source.split("/")[4],
      item.facts,
    ]),
  );
  const names = new Set([
    ...projects.map((p) => p.name),
    ...sources.map((s) => s.repo),
    ...readmes.keys(),
  ]);
  for (const name of names) {
    const project = projects.find((p) => p.name === name);
    const curated = sources.find((s) => s.repo === name);
    const text =
      project?.description ||
      readmes.get(name) ||
      (curated ? curated.summary + " " + curated.detail : "");
    facts.push({
      id: "repo." + name,
      title: name,
      type: "GitHub",
      detail: [curated?.name, project?.language, ...(project?.topics ?? [])]
        .filter(Boolean)
        .join(" · "),
      text: text || "The repository has no public description.",
    });
  }
  return facts;
}

// GitHub's public calendar counts contributions across activity types.
// Reject partial responses or a changed calendar format instead of reporting zero.
export function parseCalendar(html: string): Activity | null {
  const expected = html.match(
    /id="js-contribution-activity-description"[^>]*>\s*([\d,]+)\s+contributions?\s+in the last year/i,
  )?.[1];
  if (!expected) return null;
  const totals = new Map<string, number>();
  for (const [, id, raw] of html.matchAll(
    /<tool-tip\b[^>]*\bfor="(contribution-day-component-[\d-]+)"[^>]*>\s*(No|[\d,]+) contributions? on /gi,
  ))
    totals.set(
      id,
      raw.toLowerCase() === "no" ? 0 : Number(raw.replaceAll(",", "")),
    );
  const days = new Map<string, number>();
  for (const [tag] of html.matchAll(/<td\b[^>]*\bdata-date="[^"]+"[^>]*>/g)) {
    const day = tag.match(/data-date="(\d{4}-\d{2}-\d{2})"/)?.[1];
    const count = totals.get(tag.match(/\bid="([^"]+)"/)?.[1] ?? "");
    if (!day || count === undefined || !Number.isFinite(Date.parse(day)))
      return null;
    days.set(day, count);
  }
  if (days.size < 365 || days.size > 372) return null;
  const dates = [...days.keys()].sort();
  const from = dates[0],
    to = dates[dates.length - 1];
  if ((Date.parse(to) - Date.parse(from)) / 86400000 !== dates.length - 1)
    return null;
  const monthly = new Map<string, Month>();
  let total = 0,
    active = 0;
  for (const date of dates) {
    const month = date.slice(0, 7);
    const row = monthly.get(month) ?? { month, count: 0, active: 0 };
    const count = days.get(date)!;
    row.count += count;
    total += count;
    if (count) {
      row.active++;
      active++;
    }
    monthly.set(month, row);
  }
  return total === Number(expected.replaceAll(",", ""))
    ? { from, to, total, active, months: [...monthly.values()] }
    : null;
}

export function languageStats(projects: Repository[]) {
  const languages = new Map<string, number>();
  for (const { language } of projects) {
    const label = language || "Unspecified";
    languages.set(label, (languages.get(label) ?? 0) + 1);
  }
  return [...languages.entries()].sort(
    (a, b) => b[1] - a[1] || a[0].localeCompare(b[0]),
  );
}
