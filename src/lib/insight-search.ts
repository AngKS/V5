import { fieldLead, focusedNoteSlugs, noteById } from "../content/knowledge";
import type { Encoder } from "./embeddings";
import { languageStats, type Fact, type Insights } from "./insight-data";
import { type Block, type View, sources } from "./view-plan";
import { resumeStory } from "./resume-stories";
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
  [
    /\b(search|retrieval|rag|documents?|paperwork)\b/i,
    "retrieval faiss indexing document",
  ],
  [/\b(e-?commerce|shopping|online store)\b/i, "storefront catalog shopping"],
  [/\b(spirals?|parkinsons?|illness|handwriting)\b/i, "hand drawn spirals"],
  [/\b(finance|financial|insurance|insurtech)\b/i, "fwd chatbot insurance"],
  [/\b(machine learning|ai|deep learning)\b/i, "models ml engineering"],
  [
    /\b(how .+ built|how did \w+ build|architect\w*|implementation|tech stack)\b/i,
    "engineered pipeline runtime",
  ],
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
// Presentation words don't identify a repository. Keep the distinguishing
// terms (e.g. "Morse") for both keyword coverage and the embedding.
function queryTerms(query: string) {
  const words = terms(query);
  return /\b(readmes?|demos?|github pages|project archive)\b/i.test(query)
    ? words.filter(
        (word) =>
          !/^(live|demos?|readmes?|pages|archive|all|older|open|view|play|try)$/.test(
            word,
          ),
      )
    : words;
}
// Hybrid retrieval: dense similarity for paraphrases, token coverage and
// identity matches for uncommon repository names and technical acronyms.
export function searchFacts(query: string, facts: Fact[], encode?: Encoder) {
  const tokens = [...new Set(queryTerms(query))];
  const expanded = concepts
    .filter(([pattern]) => pattern.test(query))
    .flatMap(([, words]) => words.split(" "));
  const needle = compact(query);
  const focus = focusedNoteSlugs(query).map((slug) => "note." + slug);
  if (focus.length) {
    const notes = focus.flatMap((id) => facts.find((f) => f.id === id) ?? []);
    if (notes.length) return notes;
  }
  const vector = encode?.([...tokens, ...expanded]);
  const github =
    /\b(github|repos?|repositor(?:y|ies)|open source|readmes?|live demos?)\b/i.test(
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
  const leadership =
    /\b(leadership|manag\w+ (?:a |the )?(?:people|teams?))\b/i.test(query);
  // Leading an event or a project is distinct from managing people.
  const managingPeople =
    /\b(lead|led|manag\w*|supervis\w*)\b.{0,35}\b(teams?|people|staff|developers?)\b/i.test(
      query,
    );
  const namedProjects: string[] =
    query
      .toLowerCase()
      .match(/\b(sundown|lychee|mocha|dothi|fwd|groundcrew|mindef)\b/g) ?? [];
  if (/\b(army|national service|saf)\b/i.test(query))
    namedProjects.push("mindef");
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
      const note = noteById(fact.id);
      const namedNote = note && needle.includes(compact(note.subject));
      const score =
        (namedNote ? 0.75 : 0) +
        (exact ? 3 : 0) +
        (titleHit ? 0.5 : 0) +
        coverage * 0.76 +
        cosine +
        related * 0.42 +
        (namedProjects.some((name) => title.includes(name)) ? 1.3 : 0) +
        (managingPeople &&
        /\b(led|managed|supervised)\b[^.]{0,42}\b(team|people|staff|developers)\b/i.test(
          fact.text,
        )
          ? 1
          : 0) +
        (leadership && /\b(led|president)\b/i.test(fact.text) ? 1 : 0);
      return { fact, score, exact, coverage, cosine, related };
    })
    .filter(({ fact, exact, coverage, cosine, related }) => {
      if (exact) return true;
      if ((github || resume) && fact.type === "Field note") return false;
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
  // An exact repo match can otherwise crowd out its own design notes.
  const lead = matches[0];
  if (
    matches.length === 1 &&
    lead.type === "GitHub" &&
    named.has(lead.id) &&
    !github &&
    !resume
  ) {
    const companion = facts.find((f) => noteById(f.id)?.repo === lead.title);
    if (companion) matches.push(companion);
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

function quantity(n: number, noun: string, plural = noun + "s") {
  return n.toLocaleString("en-GB") + " " + (n === 1 ? noun : plural);
}
export const monthLabel = (month: string) =>
  new Date(month + "-01T00:00:00Z").toLocaleDateString("en-GB", {
    month: "short",
    year: "numeric",
    timeZone: "UTC",
  });
const fullMonth = (month: string) =>
  new Date(month + "-01T00:00:00Z").toLocaleDateString("en-GB", {
    month: "long",
    year: "numeric",
    timeZone: "UTC",
  });
function activityAnswer(query: string, data: Insights) {
  const activity = data.activity;
  if (!activity) return "GitHub's contribution calendar is unavailable.";
  const total = quantity(activity.total, "contribution");
  if (/\bcommits?\b/i.test(query))
    return `GitHub reports ${total} in this period. The calendar combines commits with other activity. The total does not give a commit count.`;
  const month = activity.months.find((m) => {
    const [name, year] = monthLabel(m.month).split(" ");
    return (
      new RegExp("\\b" + name + "[a-z]*\\b", "i").test(query) &&
      (query.includes(year) ||
        (!/\b20\d\d\b/.test(query) && year === activity.to.slice(0, 4)))
    );
  });
  if (month)
    return `GitHub shows ${quantity(month.count, "contribution")} across ${quantity(month.active, "active day")} in ${fullMonth(month.month)}.`;
  const peak = activity.months.reduce((best, row) =>
    row.count > best.count ? row : best,
  );
  const summary = `GitHub shows ${total} across ${quantity(activity.active, "active day")} in the displayed year.`;
  return peak.count
    ? summary +
        ` ${fullMonth(peak.month)} had the most contributions with ${peak.count.toLocaleString("en-GB")}.`
    : summary;
}
function languageAnswer(query: string, data: Insights) {
  const { count, languages, stars, starred } = repoStats(data);
  if (!count) return "GitHub's repository statistics are unavailable.";
  const repos = quantity(count, "public repository", "public repositories");
  if (/\b(stars?|starred)\b/i.test(query))
    return (
      `GitHub reports ${quantity(stars, "star")} across ${repos}. This count excludes forks.` +
      (starred.length && count > 1
        ? ` ${starred[0].name} has the most stars at ${starred[0].stars}.`
        : "")
    );
  const top = languages.find(([name]) => name !== "Unspecified");
  return (
    `GitHub lists ${repos} here. The list excludes forks.` +
    (top
      ? ` ${top[0]} is the primary language in ${quantity(top[1], "repository", "repositories")}.`
      : "")
  );
}
function recentAnswer(query: string, data: Insights) {
  if (!data.recent) return "GitHub's recent activity feed is unavailable.";
  const selected = data.recent.find((r) =>
    compact(query).includes(compact(r.repo.split("/")[1])),
  );
  const row = selected ?? data.recent[0];
  if (!row)
    return "GitHub's latest public sample has no pushes or pull requests.";
  return `GitHub's latest public sample shows ${quantity(row.pushes, "push", "pushes")} and ${quantity(row.pullRequests, "pull request event")} for ${row.repo}.`;
}
function excerpt(text: string, max: number) {
  return text.length > max
    ? text.slice(0, max - 1).replace(/\s+\S*$/, "") + "…"
    : text;
}
function summarize(matches: Fact[], query: string, data: Insights) {
  const lead = matches[0];
  const repoList = matches.filter((m) => m.type === "GitHub");
  if (
    repoList.length > 1 &&
    /\b(compare|versus|vs|and|difference)\b/i.test(query)
  ) {
    return repoList
      .slice(0, 2)
      .map((f) => {
        const source = sources.find((s) => s.repo === f.title);
        const project = data.projects.find((p) => p.name === f.title);
        return (
          (project?.language
            ? `GitHub lists ${project.language} as the main language for ${f.title}. `
            : "") +
          (source?.summary ??
            `The ${f.title} repository says "${excerpt(project?.description || f.text, 125)}".`)
        );
      })
      .join(" ")
      .slice(0, 530);
  }
  const note = noteById(lead.id);
  if (note) return note.summary;
  if (lead.type === "GitHub") {
    const source = sources.find((s) => s.repo === lead.title);
    const project = data.projects.find((p) => p.name === lead.title);
    return (
      source?.summary ??
      `The ${lead.title} repository says "${excerpt(project?.description || lead.text, 360)}".`
    );
  }
  if (lead.text.startsWith("Led an 8-person"))
    return (
      "At MINDEF, Kah Shin led eight people as project manager and lead developer." +
      (matches.some((f) => f.text.startsWith("President, SUTD"))
        ? " His résumé lists him as president of the SUTD AI Interest Group."
        : "")
    );
  if (
    lead.title === "Sundown" &&
    /\b(built|build|architecture|how)\b/i.test(query)
  )
    return "Sundown uses Bluetooth beacons to estimate where residents are indoors. In project tests, the service on Amazon Web Services sent each location to the floor plan in under three seconds.";
  return `Kah Shin's résumé lists "${excerpt(lead.text, 295)}" under "${lead.title}".`;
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
  // A specific implementation question needs the cited result before a
  // generic project walkthrough or the GitHub activity chart.
  const topic = lead && noteById(lead.id);
  if (
    topic &&
    first !== "Leadership" &&
    !topic.slug.startsWith("fwd-") &&
    focusedNoteSlugs(query)[0] === topic.slug
  ) {
    const ids = matches.map((f) => f.id);
    const order = (view.order ?? []).filter(
      (block) =>
        block !== "Contributions" && block !== "Recent" && block !== "Metrics",
    );
    return {
      view: {
        ...view,
        order: [...new Set<Block>(["Sources", ...order])],
        matches: ids,
      },
      answer: (topic.panel && fieldLead(topic.panel, ids)) ?? topic.summary,
    };
  }
  // A named demo should lead with its own play button even if the question
  // also contains the words that ordinarily open the whole archive.
  const showProject =
    first === "Archive" &&
    lead?.type === "GitHub" &&
    (compact(query).includes(compact(lead.title)) ||
      queryTerms(query).some((word) =>
        terms(lead.title + " " + lead.text).includes(word),
      ));
  if (first && resumeStory(query)?.block === first && !showProject) {
    const notes = matches.flatMap((f) => noteById(f.id) ?? []);
    const showNotes =
      notes.length > 0 &&
      (first === "Career" ||
        first === "CaseStudy" ||
        (first === "Leadership" && notes[0].slug === "builders-lodge"));
    // Keep the role or project in focus, then show the supporting evidence.
    const research =
      notes.some((n) => n.slug === "fwd-sentiment") &&
      notes.some((n) => n.slug === "fwd-identity");
    const specific =
      /research|sentiment|thai|whats[ -]?app|voice|inference|intent|kyc|origin|design|user study|problem|routing|training|prototype|speech|handoff|mlops|retrieval|transformer|\bfi\b/i.test(
        query,
      );
    return {
      view: {
        ...view,
        ...(showNotes
          ? {
              order: [
                ...new Set<Block>([first, "Sources", ...(view.order ?? [])]),
              ],
            }
          : {}),
        matches: matches.map((f) => f.id),
      },
      answer:
        showNotes && research
          ? "At FWD, Kah Shin explored whether a model could recognise frustration in Thai chatbot feedback and how to package a sentiment model for AWS Lambda. He also researched computer vision and natural language processing for identity checks."
          : showNotes && specific
            ? notes[0].summary
            : localAnswer(view),
    };
  }
  let answer = localAnswer(view);
  const order: Block[] = [...(view.order ?? [])];
  if (first === "Contributions") answer = activityAnswer(query, data);
  else if (first === "Recent") answer = recentAnswer(query, data);
  else if (first === "Languages") answer = languageAnswer(query, data);
  else if (
    lead &&
    first !== "Metrics" &&
    !(
      first === "Writing" &&
      /\b(blog|writing|articles?|posts?|medium)\b/i.test(query)
    )
  ) {
    order.unshift("Sources");
    answer = summarize(matches, query, data);
  }
  const selected = order.includes("Sources") ? matches.map((f) => f.id) : [];
  return {
    view: { ...view, order: [...new Set(order)], matches: selected },
    answer,
  };
}
