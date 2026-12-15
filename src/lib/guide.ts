export const routes = [
  {
    name: "show_resume",
    label: "Hiring",
    title: "Experience & résumé",
    description: "Hiring, work history, qualifications and CV",
    copy: "Kah Shin led an AWS migration in the Singapore Army and now designs onboarding workflows at GroundCrew.io.",
    links: [
      ["Experience", "#experience"],
      ["Résumé (PDF)", "/resume.pdf"],
    ],
  },
  {
    name: "explore_engineering",
    label: "Engineering",
    title: "Inside the build",
    description:
      "Engineering, software architecture, AI agents, AWS and source code",
    copy: "Lychee AI recovers interrupted sessions and asks for approval before sensitive tool calls. Explore the projects or see how this site works.",
    links: [
      ["Selected work", "#portfolio"],
      ["Engine Room", "/engine"],
    ],
  },
  {
    name: "see_business_results",
    label: "Business",
    title: "From pilot to acquisition",
    description:
      "Client work, business results, product outcomes and collaboration",
    copy: "Kah Shin co-founded Mocha Docs and built its document search. The enterprise client acquired the platform after a three-month pilot.",
    links: [
      ["Selected work", "#portfolio"],
      ["Get in touch", "#contact"],
    ],
  },
  {
    name: "explore_portfolio",
    label: "Explore",
    title: "Take a look around",
    description: "Personal interests, writing, surprises and a general tour",
    copy: "Read about Kah Shin’s interest in explainable AI and computer vision, or head straight to his latest writing.",
    links: [
      ["About", "#about"],
      ["Writing", "#writing"],
    ],
  },
] as const;
export const tools = [
  [
    "show_resume",
    "Show the resume, CV, hiring qualifications, career or work experience",
  ],
  [
    "show_technical_projects",
    "Show engineering projects, tech stack, architecture, GitHub source code or demos",
  ],
  [
    "show_client_results",
    "Show client outcomes, business impact or case studies",
  ],
  ["show_blog_posts", "Show blog articles, writing and personal interests"],
].map(([name, description]) => ({
  name,
  description,
  parameters: { type: "object", properties: {} },
}));
export const signals = {
  "LinkedIn referral": [1, 0, 0, 0],
  "GitHub referral": [0, 1, 0, 0],
  "Résumé link": [4, 0, 0, 0],
  "Experience expanded": [3, 1, 0, 0],
  "GitHub link": [0, 4, 0, 0],
  "Lychee AI": [0, 3, 0, 0],
  "Engine Room": [0, 4, 0, 1],
  "Mocha Docs": [0, 0, 3, 0],
  "Contact link": [0, 0, 2, 0],
  Writing: [0, 0, 0, 3],
  About: [0, 0, 0, 2],
};
export type Signal = keyof typeof signals;
export function referral(url: string): Signal | undefined {
  try {
    const host = new URL(url).hostname;
    if (/(^|\.)linkedin\.com$/.test(host)) return "LinkedIn referral";
    if (/(^|\.)github\.com$/.test(host)) return "GitHub referral";
  } catch {}
}
export function score(history: Signal[]) {
  const points = routes.map((_, i) =>
    [...new Set(history)].reduce((n, key) => n + signals[key][i], 0),
  );
  const max = Math.max(...points);
  return {
    points,
    index:
      max >= 2 && points.indexOf(max) === points.lastIndexOf(max)
        ? points.indexOf(max)
        : -1,
  };
}
// Preserve a concrete project request independently of the chosen perspective.
export function projectMatch(query: string) {
  const hits = [/\blychee\b/i, /\bsundown\b/i, /\bmocha\b/i].map((re) =>
    re.test(query),
  );
  return hits.filter(Boolean).length === 1 ? hits.indexOf(true) : -1;
}
export function match(query: string) {
  const matches = [
    /\b(hiring|hire|jobs?|work history|employment|resume|cv|recruiter|qualifications)\b|résumé/i,
    /\b(code|engineering|architecture|tech stack|github|aws|infrastructure|built|implementation|engineering manager)\b/i,
    /\b(business|clients?|collaborate|acquisition|outcomes?|results?|pilot)\b/i,
    /\b(surprise|writing|blog|tour|interests)\b/i,
  ].map((re) => re.test(query));
  const project = projectMatch(query);
  if (!matches.some(Boolean) && project >= 0) return project === 2 ? 2 : 1;
  return matches.filter(Boolean).length === 1 ? matches.indexOf(true) : -1;
}
