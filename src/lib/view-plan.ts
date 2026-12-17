import { noteById } from "../content/knowledge";
import { spotlights, type Spotlight } from "./resume-stories";
import type { UIMessage } from "ai";

export const sources = [
  {
    repo: "melonspeak",
    name: "MelonSpeak",
    area: "On-device AI",
    summary:
      "A Chrome and Firefox extension that reads articles or highlighted text aloud on the device.",
    detail:
      "A browser side panel handles playback, voice selection and reading speed. Speech runs locally after the first model download.",
    keywords: /\b(melonspeak|speech|voice|tts|on.device|accessibility)\b/i,
  },
  {
    repo: "Layer",
    name: "Layer",
    area: "Design tools",
    summary:
      "An iPad canvas that turns Apple Pencil sketches into editable interfaces and SwiftUI code.",
    detail:
      "A rectangle sets the phone frame. Gestures inside it become titles, images, text and buttons that can be edited.",
    keywords: /\b(layer|ipad|swiftui|sketch|design tools?)\b/i,
  },
  {
    repo: "HackOMania-2026",
    name: "TruthStake",
    area: "News literacy",
    summary:
      "A prediction market where people use virtual credits to assess the credibility of news stories.",
    detail:
      "The publication is hidden while readers decide how much they trust an article. Built for HackOMania 2026.",
    keywords: /\b(truthstake|hackomania|news|prediction market)\b/i,
  },
  {
    repo: "V5",
    name: "This portfolio",
    area: "Web engineering",
    summary:
      "A comic-inspired portfolio built with Next.js, TypeScript and Motion on Vercel.",
    detail:
      "The Engine Room shows how the site renders, collects project information and supports AI interactions.",
    keywords:
      /\b(v5|vercel|next\.?js|this (site|portfolio|website)|engine room)\b/i,
  },
  {
    repo: "SUTD-Git-Gud-2026-Workshop",
    name: "Git Gud",
    area: "Interactive workshop",
    summary: "A bounty wall for SUTD’s version control workshop.",
    detail:
      "Each poster on the wall came from a participant’s GitHub pull request.",
    keywords: /\bgit[ -]?gud\b|bounty wall/i,
  },
  {
    repo: "SUTD-ReQuest",
    name: "ReQuest",
    area: "Hardware interface",
    summary: "A browser console for an ESP32 assistance device.",
    detail:
      "Explore the controls for voice messages, proximity pings and assistance requests. Connecting hardware requires opening the site directly.",
    keywords:
      /\b([Ee][Ss][Pp]32|[Hh]elper console|SUTD-ReQuest|[Rr]equest console)\b|\bReQuest\b/,
  },
] as const;
export type Source = (typeof sources)[number];
export type RepoInfo = {
  repo: string;
  summary: string;
  headings: string[];
  implementation: string[];
  features: string[];
  excerpt: string;
  source: "Firecrawl" | "GitHub" | "Portfolio";
};
export type RepoMessage = UIMessage<unknown, { repository: RepoInfo }>;
export const urlFor = (s: Source) => "https://github.com/AngKS/" + s.repo;
export function repoIndex(text: string) {
  return sources.findIndex((s) => s.keywords.test(text));
}
export const defaultSource = [3, 0, 1, 2];
export const catalog = [
  "Career",
  "Evidence",
  "Work",
  "Repos",
  "Bio",
  "Writing",
  "Sources",
  "Contributions",
  "Recent",
  "Languages",
  "Metrics",
  "Leadership",
  "Achievements",
  "Education",
  "Skills",
  "CaseStudy",
  "Archive",
] as const;
export function validFactId(id: string) {
  return /^(?:cv\.\d{1,4}|repo\.[\w.-]{1,100})$/.test(id) || !!noteById(id);
}
export type Block = (typeof catalog)[number];
export type View = {
  layout: number;
  project: number;
  focus: number;
  spotlight?: Spotlight;
  pinned?: boolean;
  order?: Block[];
  stories?: number[];
  matches?: string[];
  starred?: boolean;
};
export const original: View = { layout: -1, project: 0, focus: -1 };
export function restoreView(saved: string | null): View {
  try {
    const v = JSON.parse(saved ?? "null");
    if (
      v &&
      [0, 1, 2, 3].includes(v.layout) &&
      [0, 1, 2].includes(v.project) &&
      Number.isInteger(v.focus) &&
      v.focus >= -1 &&
      v.focus < sources.length
    )
      return {
        layout: v.layout,
        project: v.project,
        focus: v.focus,
        ...(spotlights.includes(v.spotlight) ? { spotlight: v.spotlight } : {}),
        ...(v.pinned === true ? { pinned: true } : {}),
        ...(v.starred === true ? { starred: true } : {}),
        ...(Array.isArray(v.matches) &&
        v.matches.length <= 3 &&
        v.matches.every(
          (id: unknown) => typeof id === "string" && validFactId(id),
        )
          ? { matches: [...new Set<string>(v.matches)] }
          : {}),
        ...(Array.isArray(v.order) &&
        v.order.length <= catalog.length &&
        v.order.every((b: Block) => catalog.includes(b))
          ? { order: [...new Set<Block>(v.order)] }
          : {}),
        ...(Array.isArray(v.stories) &&
        v.stories.length <= 10 &&
        v.stories.every((n: number) => Number.isInteger(n) && n >= 0 && n < 10)
          ? { stories: [...new Set<number>(v.stories)] }
          : {}),
      };
  } catch {}
  return original;
}
const plans = [
  [
    "Career",
    "Metrics",
    "Leadership",
    "Achievements",
    "Education",
    "Skills",
    "Work",
    "Repos",
    "Bio",
    "Writing",
  ],
  [
    "Repos",
    "Contributions",
    "Languages",
    "CaseStudy",
    "Archive",
    "Skills",
    "Work",
    "Evidence",
    "Writing",
    "Career",
    "Bio",
  ],
  [
    "Evidence",
    "Metrics",
    "CaseStudy",
    "Leadership",
    "Work",
    "Repos",
    "Bio",
    "Career",
    "Writing",
  ],
  ["Writing", "Archive", "Repos", "Bio", "Work", "Career"],
] as const;

export function blocks(view: View): Block[] {
  const base: Block[] = [...(plans[view.layout] ?? [])];
  if (!base.length) return [];
  const priority =
    view.focus >= 0
      ? "Repos"
      : view.layout === 1 && view.project !== 0
        ? "Work"
        : base[0];
  return [...new Set([...(view.order ?? []), priority, ...base])];
}
export function pageProgram(view: View) {
  return (
    "root = Page([" +
    blocks(view)
      .map((name) => name + "()")
      .join(", ") +
    "])"
  );
}
