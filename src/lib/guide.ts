export const routes = [
  {
    name: "show_resume",
    label: "Hiring",
    title: "Experience and résumé",
    description: "Hiring, work history, qualifications and CV",
    copy: "In the Singapore Army, Kah Shin led a team of eight and built a dashboard for reviewing form submissions. Now he designs how clients sign up and verify their identity at GroundCrew.io.",
    links: [
      ["Experience", "#experience"],
      ["Résumé PDF", "/resume.pdf"],
    ],
  },
  {
    name: "explore_engineering",
    label: "Engineering",
    title: "Project engineering",
    description:
      "Engineering, software architecture, AI agents, AWS and source code",
    copy: "Kah Shin built MelonSpeak so you can listen to a web page on your own device. With Layer, you can turn an Apple Pencil sketch into an editable SwiftUI interface.",
    links: [
      ["Selected work", "#portfolio"],
      ["Engine room", "/engine"],
    ],
  },
  {
    name: "see_business_results",
    label: "Business",
    title: "The Mocha Docs acquisition",
    description:
      "Client work, business results, product outcomes and collaboration",
    copy: "Kah Shin co-founded Mocha Docs and built the search tool that hundreds of employees tried during a three-month pilot. The enterprise client went on to acquire the platform.",
    links: [
      ["Selected work", "#portfolio"],
      ["Contact me", "#contact"],
    ],
  },
  {
    name: "explore_portfolio",
    label: "Explore",
    title: "Writing and interests",
    description: "Personal interests, writing, surprises and a general tour",
    copy: "Kah Shin used heatmaps to see what a model picked up in a hand-drawn spiral. On Medium, he writes about the choices behind his projects, including this portfolio.",
    links: [
      ["About", "#about"],
      ["Writing", "#writing"],
    ],
  },
] as const;
export const tools = [
  [
    "show_resume",
    "Show a resume, work experience, career, education, skills and leadership for recruiters",
  ],
  [
    "show_github_projects",
    "Show GitHub projects, code repositories, contributions, stars, languages and engineering activity",
  ],
  [
    "show_business_results",
    "Show business results, client case studies and impact metrics",
  ],
  [
    "show_blog_posts",
    "Show writing, blog posts, Medium articles and personal interests",
  ],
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
