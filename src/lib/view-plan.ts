import { noteById, fieldPanels, type FieldPanel } from "../content/knowledge";
import { spotlights, type Spotlight } from "./resume-stories";
import type { UIMessage } from "ai";

export const sources = [
  {
    repo: "melonspeak",
    name: "MelonSpeak",
    area: "On-device AI",
    summary:
      "MelonSpeak reads articles or selected text aloud in Chrome and Firefox.",
    detail:
      "Choose a voice and set the pace in the side panel. Once you've downloaded the model, your device can read the page aloud offline.",
    keywords: /\b(melonspeak|speech|voice|tts|on.device|accessibility)\b/i,
  },
  {
    repo: "Layer",
    name: "Layer",
    area: "Design tools",
    summary:
      "Layer lets designers sketch interfaces on an iPad with Apple Pencil and export SwiftUI code.",
    detail:
      "Start with a rectangle for the phone, then sketch a button or an image inside it. You can edit each element before exporting the code.",
    keywords: /\b(layer|ipad|swiftui|sketch|design tools?)\b/i,
  },
  {
    repo: "HackOMania-2026",
    name: "TruthStake",
    area: "News literacy",
    summary:
      "In TruthStake's prediction market, you rate a news story with virtual credits before you find out who published it.",
    detail:
      "Would knowing the publisher change your judgement? That's the question the team explored at HackOMania 2026.",
    keywords: /\b(truthstake|hackomania|news|prediction market)\b/i,
  },
  {
    repo: "V5",
    name: "This portfolio",
    area: "Web engineering",
    summary:
      "Kah Shin built this portfolio in the style of a comic book using Next.js, TypeScript and Motion. Vercel hosts it.",
    detail:
      "In the engine room you can see how a GitHub project ends up on this page and what happens when you ask a question.",
    keywords:
      /\b(v5|vercel|next\.?js|this (site|portfolio|website)|engine room)\b/i,
  },
  {
    repo: "SUTD-Git-Gud-2026-Workshop",
    name: "Git Gud",
    area: "Interactive workshop",
    summary:
      "At SUTD's Git Gud workshop, participants learnt version control by adding their own bounty posters to a shared gallery.",
    detail:
      "Each participant submitted a poster in a pull request. Once it merged, GitHub Actions published the updated gallery.",
    keywords: /\bgit[ -]?gud\b|bounty wall/i,
  },
  {
    repo: "SUTD-ReQuest",
    name: "ReQuest",
    area: "Hardware interface",
    summary:
      "ReQuest lets users control an ESP32 assistance device in a browser.",
    detail:
      "The console has controls for voice messages, proximity signals and assistance requests. Open the site in its own tab to connect a device.",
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
  ...fieldPanels,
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

export function isFieldPanel(block: Block): block is FieldPanel {
  return fieldPanels.some((panel) => panel === block);
}

// Resolve the same evidence slots for model output, local answers and saved
// layouts. Only a reviewed citation can supply a visual. The model can't
// invent a chart, its values or a destination URL.
function evidenceOrder({ order = [], matches = [] }: View): Block[] {
  if (!order.some((b) => b === "Sources" || isFieldPanel(b))) return order;
  const available = new Set<Block>(
    matches.map((id) => noteById(id)?.panel ?? "Sources"),
  );
  const result: Block[] = [];
  for (const block of order) {
    if (block === "Sources") {
      for (const panel of available) {
        if (panel === "Sources" || !order.includes(panel)) result.push(panel);
      }
    } else if (!isFieldPanel(block) || available.has(block)) result.push(block);
  }
  // An explicit component may be the only evidence slot in an A2UI plan.
  for (const panel of available)
    if (!result.includes(panel)) result.push(panel);
  return result;
}

export function blocks(view: View): Block[] {
  const base: Block[] = [...(plans[view.layout] ?? [])];
  if (!base.length) return [];
  const priority =
    view.focus >= 0
      ? "Repos"
      : view.layout === 1 && view.project !== 0
        ? "Work"
        : base[0];
  return [...new Set([...evidenceOrder(view), priority, ...base])];
}

// The project can set the lead section for a new answer. A change inside an
// existing panel should keep the reader's section and the rest of the order.
export function selectProject(view: View, project: number): View {
  return { ...view, project, order: blocks(view) };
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
