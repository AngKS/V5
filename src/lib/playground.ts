import { fieldLead, noteById } from "../content/knowledge";
import { z } from "zod/v4";
import {
  blocks,
  catalog,
  isFieldPanel,
  defaultSource,
  validFactId,
  sources,
  repoIndex,
  type Block,
  type View,
} from "./view-plan";
import { spotlights, resumeStory, storyAnswer } from "./resume-stories";
import { match, projectMatch, routes } from "./guide";

export const profiles = [
  "Recruiter",
  "Engineering manager",
  "Business owner",
  "Just exploring",
] as const;
// A2UI v0.9 custom catalog. Only the Page node carries presentation data.
// Leaf IDs point to the site's own components, never generated markup or URLs.
const surfaceId = "portfolio";
const version = "v0.9";
export const createSurface = {
  version,
  createSurface: { surfaceId, catalogId: "thatasiandude.com:portfolio" },
} as const;
const block = z.enum(catalog);
const storyIds = z.array(z.number().int().min(0).max(9)).max(10);
export const decisionSchema = z.strictObject({
  profile: z.enum(profiles),
  project: z.enum(["Lychee AI", "Sundown", "Mocha Docs"]),
  repository: z.enum(["none", ...sources.map((s) => s.repo)]),
  priorities: z.array(block).min(1).max(catalog.length),
  stories: storyIds,
  answer: z.string().trim().min(1).max(540),
});
export type Decision = z.infer<typeof decisionSchema>;
export function decisionView(plan: Decision): View {
  return {
    layout: profiles.indexOf(plan.profile),
    project: ["Lychee AI", "Sundown", "Mocha Docs"].indexOf(plan.project),
    focus: sources.findIndex((source) => source.repo === plan.repository),
    order: [...new Set(plan.priorities)],
    stories: [...new Set(plan.stories)],
  };
}
export function updateSurface(view: View, answer: string) {
  const children = blocks(view);
  return {
    version,
    updateComponents: {
      surfaceId,
      components: [
        {
          id: "root",
          component: "Page",
          children,
          layout: view.layout,
          ...(view.spotlight ? { spotlight: view.spotlight } : {}),
          project: view.project,
          focus: view.focus,
          stories: view.stories ?? [],
          matches: view.matches ?? [],
          starred: view.starred ?? false,
          answer,
        },
        ...children.map((id) => ({ id, component: id })),
      ],
    },
  };
}
const root = z.strictObject({
  id: z.literal("root"),
  component: z.literal("Page"),
  children: z.array(block).min(1).max(catalog.length),
  layout: z.number().int().min(0).max(3),
  project: z.number().int().min(0).max(2),
  spotlight: z.enum(spotlights).optional(),
  focus: z
    .number()
    .int()
    .min(-1)
    .max(sources.length - 1),
  stories: storyIds,
  matches: z.array(z.string().refine(validFactId)).max(3).optional(),
  starred: z.boolean().optional(),
  answer: z.string().trim().min(1).max(540),
});
const message = z.strictObject({
  version: z.literal(version),
  updateComponents: z.strictObject({
    surfaceId: z.literal(surfaceId),
    components: z.tuple(
      [root],
      z.strictObject({ id: block, component: block }),
    ),
  }),
});
export function readSurface(data: unknown) {
  const [page, ...sections] = message.parse(data).updateComponents.components;
  const { children: order, layout, project, focus, stories, answer } = page;
  if (
    sections.length !== order.length ||
    new Set(order).size !== order.length ||
    order.some(
      (block) =>
        isFieldPanel(block) &&
        !page.matches?.some((id) => noteById(id)?.panel === block),
    ) ||
    sections.some(({ id, component }, i) => id !== component || id !== order[i])
  )
    throw new Error("Unknown portfolio component");
  return {
    view: {
      layout,
      project,
      focus,
      order,
      stories,
      ...(page.spotlight ? { spotlight: page.spotlight } : {}),
      ...(page.matches?.length ? { matches: page.matches } : {}),
      ...(page.starred ? { starred: true } : {}),
    },
    answer,
  };
}

export function localView(text: string, previous: View, explicit = -1): View {
  const focus = repoIndex(text);
  const requested = projectMatch(text);
  let layout = explicit >= 0 ? explicit : match(text);
  if (layout < 0)
    layout = focus >= 0 ? 1 : previous.layout >= 0 ? previous.layout : 3;
  const project =
    requested >= 0
      ? requested
      : layout === previous.layout
        ? previous.project
        : layout === 2
          ? 2
          : 0;
  const story = resumeStory(text);
  const order: Block[] = story ? [story.block] : [];
  if (text) {
    if (
      /\b(push(?:es|ed)?|pull requests?|prs|contributed|recent (?:work|github|activity|contributions?))\b/i.test(
        text,
      ) ||
      (/\b(repos?|repositor(?:y|ies))\b/i.test(text) &&
        /\b(contributions?|activity)\b/i.test(text))
    )
      order.push("Recent");
    if (
      /\b(contributions?|commits?|activity|active days?|streak|busiest month|active .{0,40}github)\b/i.test(
        text,
      )
    )
      order.push("Contributions");
    if (
      /\b(languages?|stars?|starred|repo(?:sitory)? stats|github stats|how many repos(?:itories)?)\b/i.test(
        text,
      ) &&
      !/\b(resume|cv|skills)\b|résumé/i.test(text)
    )
      order.push("Languages");
    if (
      /\b(kpis?|metrics?|impact|numbers|quantifi\w+)\b/i.test(text) &&
      !order.length
    )
      order.push("Metrics");
    if (/\b(blog|writing|articles?|posts?|medium)\b/i.test(text))
      order.push("Writing");
    if (focus >= 0 || /\b(github|repositories|repos?|code)\b/i.test(text))
      order.push("Repos");
    if (
      /\b(career|experience|roles?|jobs?|resume|employment|work history)\b|résumé/i.test(
        text,
      )
    )
      order.push("Career");
    if (/\b(results?|client|impact|outcomes?)\b/i.test(text))
      order.push("Evidence");
    if (requested >= 0 || /\b(projects?|portfolio|demos?)\b/i.test(text))
      order.push("Work");
    if (/\b(about|background|education|interests?|hobbies)\b/i.test(text))
      order.push("Bio");
  }
  if (explicit < 0 && match(text) < 0 && order[0] === "Career") layout = 0;
  return {
    layout,
    project,
    focus,
    order: [...new Set(order)],
    ...(story?.spotlight ? { spotlight: story.spotlight } : {}),
    ...(/\b(stars?|starred)\b/i.test(text) ? { starred: true } : {}),
  };
}
export function localAnswer(view: View) {
  const first = blocks(view)[0];
  const lead = storyAnswer(view, first);
  if (lead) return lead;
  if (first === "Recent")
    return "GitHub reports recent pushes and pull requests for public repositories.";
  if (first === "Contributions")
    return "The chart groups Kah Shin's GitHub contributions by month.";
  if (first === "Languages")
    return "GitHub lists a primary language for each repository where it can identify one.";
  if (first === "Metrics")
    return "Kah Shin's résumé describes how his team of eight digitised over 60% of the unit's paper records and workflows at MINDEF. At Mocha Docs, a three-month pilot led to an acquisition.";
  if (isFieldPanel(first)) {
    const lead = fieldLead(first, view.matches);
    if (lead) return lead;
  }
  if (first === "Sources")
    return "These excerpts match your question about Kah Shin's work.";
  if (first === "Repos")
    return sources[view.focus >= 0 ? view.focus : defaultSource[view.layout]]
      .summary;
  if (first === "Career") return routes[0].copy;
  if (first === "Writing")
    return "On Medium, Kah Shin explains why his old portfolio no longer reflected his work and what he changed when he rebuilt it.";
  if (first === "Bio")
    return "Kah Shin studies Computer Science and Design at SUTD, where he leads the AI Interest Group. One of his projects explores how a model interprets hand-drawn spirals.";
  if (first === "Work" || first === "Evidence")
    return [
      "Lychee AI lets you ask about the page you're reading in Chrome and pick up a task if you get interrupted.",
      "Kah Shin visited a nursing home to learn how staff located residents. He built Sundown's live floor plan around what he learnt there.",
      routes[2].copy,
    ][view.project];
  return routes[view.layout].copy;
}
