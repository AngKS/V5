"use client";
import {
  useContext,
  useState,
  useEffect,
  type ReactElement,
  type ReactNode,
} from "react";
import {
  ArrowUpRight,
  FileText,
  GitFork,
  GitCommitHorizontal,
  Star,
} from "lucide-react";
import { PreviewButton } from "./live-preview";
import { noteById, noteRepository } from "@/content/knowledge";
import { profile } from "@/content/profile";
import {
  type RoutingEvent,
  analyticsAttributes,
} from "@/lib/portfolio-analytics";
import { monthLabel, repoStats } from "@/lib/insight-search";
import { InsightData } from "./use-insights";
import { useGuideLayout } from "./guide-layout";
import "./portfolio-metrics.css";

const num = (value: number) => value.toLocaleString("en-US");
export function Panel({
  id,
  title,
  children,
  source = "GitHub",
}: {
  id: string;
  title: string;
  children: ReactNode;
  source?: "GitHub" | "Résumé" | ReactElement | null;
}) {
  return (
    <section className="wrap insight-panel" id={id} data-portfolio-view={id}>
      <header>
        <h2>
          {title}
          <span>.</span>
        </h2>
        {typeof source === "string" ? (
          <a
            href={source === "GitHub" ? profile.github : profile.resume}
            {...analyticsAttributes("guide_action", id, "source")}
          >
            {source}
            <ArrowUpRight size={17} />
          </a>
        ) : (
          source
        )}
      </header>
      {children}
    </section>
  );
}
function Missing({ loading }: { loading: boolean }) {
  return (
    <p role="status">
      {loading
        ? "Loading public data…"
        : "GitHub data is unavailable. Try again later."}
    </p>
  );
}
export function SourceCards() {
  const data = useContext(InsightData);
  const { matches } = useGuideLayout();
  const results = (matches ?? []).flatMap((id) =>
    noteById(id)?.panel ? [] : (data?.facts.filter((f) => f.id === id) ?? []),
  );
  return (
    <Panel title="Sources" id="sources" source={null}>
      {results.length ? (
        <div className="insight-sources">
          {results.map((fact, index) => {
            const note = noteById(fact.id);
            const github = fact.type === "GitHub";
            const project = github
              ? data?.projects.find((p) => p.name === fact.title)
              : null;
            return (
              <article key={fact.id}>
                <a
                  aria-label={note ? "Field note, " + fact.title : undefined}
                  href={
                    note
                      ? "/knowledge#" + note.slug
                      : github
                        ? profile.github + "/" + encodeURIComponent(fact.title)
                        : profile.resume
                  }
                  {...analyticsAttributes(
                    "guide_action",
                    note ? "knowledge" : github ? "repository" : "resume",
                    "sources",
                  )}
                >
                  {github ? <GitFork size={17} /> : <FileText size={17} />}
                  {note ? note.subject : fact.type}
                  <ArrowUpRight size={17} />
                </a>
                <h3>
                  {note?.title ?? fact.title}
                  {note?.repo && !matches?.includes("repo." + note.repo) ? (
                    <PreviewButton repo={note.repo} />
                  ) : (
                    github && <PreviewButton repo={fact.title} />
                  )}
                </h3>
                {fact.detail && <small>{fact.detail}</small>}
                <p>{note && index === 0 ? note.detail : fact.text}</p>
                {note?.sutdRepo && (
                  <a
                    href={noteRepository(note)}
                    aria-label={"View " + note.title + " on GitHub"}
                    {...analyticsAttributes(
                      "outbound_clicked",
                      note.slug,
                      "sources",
                    )}
                  >
                    GitHub <ArrowUpRight size={16} />
                  </a>
                )}
                {project && (
                  <span>
                    <Star size={15} />
                    {num(project.stars)}{" "}
                    {project.stars === 1 ? "star" : "stars"}
                  </span>
                )}
              </article>
            );
          })}
        </div>
      ) : (
        <Missing loading={!data} />
      )}
    </Panel>
  );
}
const measures = [
  ["8", "People led", "MINDEF"],
  ["60%+", "Paper workflows digitised", "MINDEF"],
  ["3 months", "Enterprise pilot", "Mocha Docs"],
  ["<3 seconds", "Location update time in tests", "Sundown"],
];
export function Metrics() {
  return (
    <Panel id="metrics" title="Key figures" source="Résumé">
      <dl className="insight-measures">
        {measures.map(([value, label, name]) => (
          <div key={label}>
            <dt>{name}</dt>
            <dd>{value}</dd>
            <dd>{label}</dd>
          </div>
        ))}
      </dl>
    </Panel>
  );
}
export function Contributions() {
  const data = useContext(InsightData);
  const [selected, select] = useState("");
  const activity = data?.activity;
  const months = activity?.months ?? [];
  const peak = Math.max(1, ...months.map((m) => m.count));
  const step = 10 ** Math.floor(Math.log10(peak / 4));
  const max = Math.max(4, 4 * Math.ceil(peak / 4 / step) * step);
  const row = months.find((m) => m.month === selected);
  return (
    <Panel title="Contributions" id="contributions">
      {activity ? (
        <div className="insight-graph">
          <div className="graph-summary" aria-live="polite">
            <small>
              <GitCommitHorizontal size={22} />
              {row ? monthLabel(row.month) : "GitHub activity"}
            </small>
            <strong>{num(row?.count ?? activity.total)}</strong>
            <span>Contributions</span>
            <p>{row?.active ?? activity.active} active days</p>
            <button onClick={() => select("")} disabled={!row}>
              {row ? "Show all months" : activity.from + " to " + activity.to}
            </button>
          </div>
          <div
            className="month-chart"
            role="group"
            aria-label="Contributions by month"
          >
            <div className="chart-axis" aria-hidden>
              {[4, 3, 2, 1, 0].map((i) => (
                <span key={i}>{num((i * max) / 4)}</span>
              ))}
            </div>
            {months.map((m) => {
              const label = monthLabel(m.month);
              const name = label + " · " + num(m.count) + " contributions";
              return (
                <button
                  type="button"
                  key={m.month}
                  aria-label={name}
                  title={name}
                  aria-pressed={m === row}
                  onClick={() => select(m === row ? "" : m.month)}
                  {...analyticsAttributes(
                    "guide_action",
                    "month",
                    "contributions",
                  )}
                >
                  <i style={{ height: (100 * m.count) / max + "%" }} />
                  <span>{label.slice(0, 3)}</span>
                </button>
              );
            })}
          </div>
        </div>
      ) : (
        <Missing loading={!data} />
      )}
    </Panel>
  );
}
export function RecentActivity() {
  const data = useContext(InsightData);
  return (
    <Panel title="Recent activity" id="recent">
      {!data?.recent ? (
        <Missing loading={!data} />
      ) : !data.recent.length ? (
        <p>The latest public sample has no pushes or pull requests.</p>
      ) : (
        <div className="recent-work">
          <table>
            <caption>
              Push and pull request events in GitHub&apos;s latest public sample
            </caption>
            <thead>
              <tr>
                <th>Repository</th>
                <th>Pushes</th>
                <th>Pull request events</th>
                <th>Latest</th>
              </tr>
            </thead>
            <tbody>
              {data.recent.slice(0, 10).map((row) => (
                <tr key={row.repo}>
                  <th scope="row">
                    <div className="metric-preview">
                      <a href={"https://github.com/" + row.repo}>
                        {row.repo}
                        <ArrowUpRight size={16} />
                      </a>
                      {/^AngKS\//i.test(row.repo) && (
                        <PreviewButton repo={row.repo.split("/")[1]} />
                      )}
                    </div>
                  </th>
                  <td>{row.pushes}</td>
                  <td>{row.pullRequests}</td>
                  <td>{row.latest}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </Panel>
  );
}
export function Languages() {
  const data = useContext(InsightData);
  const { starred } = useGuideLayout();
  const [stars, setStars] = useState(!!starred);
  useEffect(() => setStars(!!starred), [starred]);
  const stats = data && repoStats(data);
  const rows: [string, number][] = stats
    ? stars
      ? stats.starred.map((p) => [p.name, p.stars])
      : stats.languages.slice(0, 5)
    : [];
  if (stats && !stars && stats.languages.length > 5)
    rows.push([
      "Other",
      stats.languages.slice(5).reduce((sum, [, n]) => sum + n, 0),
    ]);
  const max = Math.max(...rows.map(([, n]) => n), 1);
  return (
    <Panel title="Repositories" id="languages">
      {stats?.count ? (
        <div className="insight-graph">
          <div className="graph-summary">
            <small>{stars ? "Total stars" : "By primary language"}</small>
            <strong>{num(stars ? stats.stars : stats.count)}</strong>
            <span>{stars ? "GitHub stars" : "Public repositories"}</span>
            <p>This count excludes forks and empty or archived repositories.</p>
          </div>
          <div className="language-chart">
            <div role="group" aria-label="Repository breakdown">
              {["Languages", "Most stars"].map((label, i) => (
                <button
                  key={label}
                  onClick={() => setStars(!!i)}
                  aria-pressed={stars === !!i}
                  {...analyticsAttributes(
                    "guide_action",
                    i ? "stars" : "languages",
                    "repositories",
                  )}
                >
                  {label}
                </button>
              ))}
            </div>
            <dl>
              {rows.map(([name, n]) => (
                <div key={name}>
                  <dt>
                    {stars ? (
                      <div className="metric-preview">
                        <a
                          href={profile.github + "/" + encodeURIComponent(name)}
                        >
                          {name}
                          <ArrowUpRight size={14} />
                        </a>
                        <PreviewButton repo={name} />
                      </div>
                    ) : (
                      name
                    )}
                  </dt>
                  <dd>
                    <span>
                      <i style={{ width: (100 * n) / max + "%" }} />
                    </span>
                    {num(n)}
                  </dd>
                </div>
              ))}
            </dl>
            {!rows.length && <p>GitHub lists no stars.</p>}
          </div>
        </div>
      ) : (
        <Missing loading={!data} />
      )}
    </Panel>
  );
}

export function UsageChart({
  counts,
}: {
  counts: Partial<Record<RoutingEvent, number>>;
}) {
  const needle = counts.needle_decision ?? 0,
    handoff = counts.llm_handoff ?? 0;
  const local =
    needle +
    (counts.local_layout ?? 0) +
    (counts.layout_cache_hit ?? 0) +
    (counts.needle_unavailable ?? 0) +
    (counts.llm_skipped ?? 0);
  const total = local + handoff;
  const inferences =
    total - (counts.layout_cache_hit ?? 0) - (counts.needle_unavailable ?? 0);
  const fraction = inferences ? (100 * needle) / inferences : 0;
  return (
    <div className="usage-share">
      <div
        style={{
          background: inferences
            ? "conic-gradient(var(--accent) " +
              fraction +
              "%, var(--breach-rule, var(--ink)) 0)"
            : "var(--breach-rule, #dadbd8)",
        }}
      >
        <strong>{inferences ? Math.round(fraction) + "%" : "No runs"}</strong>
      </div>
      <div>
        <b>Needle decision rate</b>
        <span>
          Needle made {needle} {needle === 1 ? "decision" : "decisions"} in{" "}
          {inferences} {inferences === 1 ? "run" : "runs"}.
        </span>
        <span>
          Your device handled {local} of {total}{" "}
          {total === 1 ? "message" : "messages"}.
        </span>
      </div>
    </div>
  );
}
