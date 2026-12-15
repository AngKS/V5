import type { Encoder } from "./embeddings";
import { languageStats, type Fact, type Insights } from "./insight-data";
import { type Block, type View } from "./view-plan";
import { localAnswer } from "./playground";

const stop = new Set(
  "the and about what how did does has was with that for his her who you your can tell show find from into have where when please which give are any more some this like compare between kah shin angks work experience projects project resume github repositories repository repo repos build built use uses using help people handle really there does".split(
    " ",
  ),
);
// Expand a few domain-specific phrases whose abbreviations tokenize poorly.
const concepts: [RegExp, string][] = [
  [
    /\b(leadership|lead|led|manag\w+ (?:a |the )?(?:people|teams?)|supervis\w+)\b/i,
    "led team president",
  ],
  [
    /\b(visual impairment|blind|accessibility|read aloud|spoken|speech|audio|tts)\b/i,
    "speech aloud voice",
  ],
  [/\b(cloud|infrastructure|serverless)\b/i, "aws lambda serverless"],
  [/\b(identity checks?|onboarding|compliance)\b/i, "kyc aml verification"],
  [/\b(search|retrieval|rag)\b/i, "retrieval faiss indexing"],
];
function terms(text: string) {
  return (
    text
      .normalize("NFKD")
      .replace(/\p{M}/gu, "")
      .toLowerCase()
      .match(/[\p{L}\d]+/gu) ?? []
  ).filter(
    (t) =>
      !stop.has(t) &&
      t.length > 1 &&
      !/^(is|it|he|do|by|in|to|as|on|at|or|of|an|be|me|my)$/.test(t),
  );
}
function compact(text: string) {
  return text.toLowerCase().replace(/[^\da-z]/g, "");
}
// Hybrid retrieval: dense similarity for paraphrases, token coverage and
// identity matches for uncommon repository names and technical acronyms.
export function searchFacts(query: string, facts: Fact[], encode?: Encoder) {
  const tokens = [...new Set(terms(query))];
  const expanded = concepts
    .filter(([pattern]) => pattern.test(query))
    .flatMap(([, words]) => words.split(" "));
  const needle = compact(query);
  const vector = encode?.([...tokens, ...expanded]);
  const github = /\b(github|repos?|repositor(?:y|ies)|open source)\b/i.test(
    query,
  );
  const resume = /résumé|\b(resume|cv|job|career|employment|employer)\b/i.test(
    query,
  );
  const named = new Set(
    facts
      .filter(
        (f) =>
          f.type === "GitHub" &&
          (compact(f.title).length >= 5
            ? needle.includes(compact(f.title))
            : tokens.includes(f.title.toLowerCase())),
      )
      .map((f) => f.id),
  );
  const ranked = facts
    .map((fact) => {
      const title = terms(fact.title);
      const words = [...title, ...terms(fact.text), ...terms(fact.detail)];
      const coverage =
        tokens.filter((t) => words.includes(t)).length /
        Math.max(1, tokens.length);
      const titleHit = tokens.some(
        (t) => title.includes(t) && !["ai", "group", "design"].includes(t),
      );
      const exact = named.has(fact.id);
      const embedding = encode?.(words);
      const cosine =
        embedding && vector
          ? vector.reduce((sum, x, i) => sum + x * embedding[i], 0)
          : 0;
      const related = expanded.filter((t) => words.includes(t)).length;
      const score =
        (exact ? 3 : 0) +
        (titleHit ? 0.5 : 0) +
        coverage * 0.76 +
        cosine +
        related * 0.42;
      return { fact, score, exact, coverage, cosine, related };
    })
    .filter(({ fact, exact, coverage, cosine, related }) => {
      if (exact) return true;
      if (github !== resume && (fact.type === "GitHub") !== github)
        return false;
      return coverage > 0 || related > 0 || cosine >= 0.59;
    })
    .sort((a, b) => b.score - a.score);
  const matches: Fact[] = [];
  if (github && resume && ranked.length) {
    matches.push(ranked[0].fact);
    const other = ranked.find(({ fact }) => fact.type !== ranked[0].fact.type);
    if (other) matches.push(other.fact);
  }
  for (const { fact, score, exact } of ranked) {
    if (matches.length === 3) break;
    if (matches.includes(fact)) continue;
    if (
      !exact &&
      (score < Math.max(0.39, ranked[0].score * 0.6) ||
        matches.some((m) => m.title === fact.title))
    )
      continue;
    matches.push(fact);
  }
  return matches;
}
export function repoStats(data: Insights) {
  return {
    count: data.projects.length,
    languages: languageStats(data.projects),
    stars: data.projects.reduce((sum, p) => sum + p.stars, 0),
    starred: data.projects
      .filter((p) => p.stars)
      .sort((a, b) => b.stars - a.stars)
      .slice(0, 5)
      .map(({ name, stars }) => ({ name, stars })),
  };
}

const format = (n: number) => n.toLocaleString("en-US");
export const monthLabel = (month: string) =>
  new Date(month + "-01T00:00:00Z").toLocaleDateString("en-GB", {
    month: "short",
    year: "numeric",
    timeZone: "UTC",
  });
function activityAnswer(query: string, data: Insights) {
  const activity = data.activity;
  if (!activity)
    return "GitHub’s contribution calendar is unavailable right now.";
  if (/\bcommits?\b/i.test(query))
    return (
      "GitHub reports " +
      format(activity.total) +
      " contributions in this period. The calendar includes more than commits, so it can’t give a commit count."
    );
  const month = activity.months.find((m) => {
    const [name, year] = monthLabel(m.month).split(" ");
    return (
      query.toLowerCase().includes(name.toLowerCase()) &&
      (query.includes(year) ||
        (!/\b20\d\d\b/.test(query) && year === activity.to.slice(0, 4)))
    );
  });
  if (month)
    return (
      "GitHub shows " +
      format(month.count) +
      " contributions across " +
      month.active +
      " active days in " +
      monthLabel(month.month) +
      " within this calendar."
    );
  const peak = activity.months.reduce((best, row) =>
    row.count > best.count ? row : best,
  );
  return (
    "GitHub shows " +
    format(activity.total) +
    " contributions across " +
    activity.active +
    " active days in the displayed year." +
    (peak.count
      ? " " +
        monthLabel(peak.month) +
        " was the busiest month with " +
        format(peak.count) +
        "."
      : "")
  );
}
function languageAnswer(query: string, data: Insights) {
  const { count, languages, stars, starred } = repoStats(data);
  if (!count)
    return "GitHub’s repository statistics are unavailable right now.";
  if (/\bstars?|starred\b/i.test(query))
    return (
      "The " +
      count +
      " public, non-fork repositories in this catalog have " +
      stars +
      " stars in total." +
      (starred.length
        ? " " + starred[0].name + " leads with " + starred[0].stars + "."
        : "")
    );
  const top = languages.find(([name]) => name !== "Unspecified");
  return (
    "GitHub lists " +
    count +
    " public, non-fork repositories in this catalog." +
    (top
      ? " " + top[0] + " is the primary language in " + top[1] + " of them."
      : "")
  );
}
export function localInsight(
  query: string,
  view: View,
  data: Insights,
  encoder?: Encoder,
) {
  const first = view.order?.[0];
  const matches = searchFacts(query, data.facts, encoder);
  const lead = matches[0];
  let answer = localAnswer(view);
  const order: Block[] = [...(view.order ?? [])];
  if (first === "Contributions") answer = activityAnswer(query, data);
  else if (first === "Languages") answer = languageAnswer(query, data);
  else if (lead && first !== "Writing" && first !== "Metrics") {
    order.unshift("Sources");
    const quote =
      lead.text.length > 295
        ? lead.text.slice(0, 290).replace(/\s+\S*$/, "") + "…"
        : lead.text;
    answer =
      lead.type === "Résumé"
        ? lead.title + " — “" + quote + "”"
        : lead.title + " — " + quote;
  }
  const selected = order.includes("Sources") ? matches.map((f) => f.id) : [];
  return {
    view: { ...view, order: [...new Set(order)], matches: selected },
    answer,
  };
}
