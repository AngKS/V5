export type EngineStation = {
  id: string;
  number: string;
  name: string;
  description: string;
  detail: string;
  position: [number, number];
  height: number;
};

export const engineStations: EngineStation[] = [
  {
    id: "design",
    number: "01",
    name: "Interface design",
    position: [-4.3, -3.4],
    height: 2.2,
    description:
      "I host Barlow Condensed and DM Sans on this site. I use CSS for layout and Motion for animation.",
    detail:
      "I built the factory with Three.js. The browser loads its code separately from the home page. The animation pauses off screen and follows your reduced motion settings.",
  },
  {
    id: "render",
    number: "02",
    name: "Page rendering",
    position: [0, -3.4],
    height: 3.3,
    description:
      "I use the Next.js App Router and React to render pages. TypeScript defines the data each component and API accepts.",
    detail:
      "The home page requests projects and articles in parallel. It refreshes the data once an hour. React components in the browser handle interactions.",
  },
  {
    id: "delivery",
    number: "03",
    name: "Hosting and analytics",
    position: [4.3, -3.4],
    height: 3.4,
    description:
      "Vercel builds and hosts the site. Its delivery network serves static files, including my résumé. Vercel Functions handle API requests.",
    detail:
      "Umami counts visits and interactions without recording names. Vercel Speed Insights measures page performance in visitors' browsers.",
  },
  {
    id: "writing",
    number: "04",
    name: "Medium articles",
    position: [-4.3, 0.2],
    height: 2.6,
    description:
      "The site reads titles, images, excerpts and links from my Medium feed. It caches the results for an hour.",
    detail:
      "The site sets a time limit on the request. If the request fails, the site uses a saved copy of the feed. If Medium returns an empty feed, the page shows no articles.",
  },
  {
    id: "archive",
    number: "05",
    name: "Résumé and work history",
    position: [0, 0.2],
    height: 2.2,
    description:
      "My résumé is at /resume.pdf. The public API includes the text, section names, page count and document hash.",
    detail:
      "I reviewed my LinkedIn profile on 3 November 2026. The site keeps that copy and records differences between sources. It does not sync with LinkedIn.",
  },
  {
    id: "security",
    number: "06",
    name: "Request limits",
    position: [4.3, 0.2],
    height: 2.6,
    description:
      "Vercel Firewall limits each network to 30 AI questions per minute. It groups IPv6 addresses by their first 64 bits.",
    detail:
      "The API checks the request origin, body size and question length. It rejects requests if the limit check fails. Each region counts requests separately. These limits do not cap total spending.",
  },
  {
    id: "github",
    number: "07",
    name: "GitHub projects",
    position: [-4.3, 3.8],
    height: 2.3,
    description:
      "The site lists my public GitHub repositories. It excludes forks, archived repositories and empty projects.",
    detail:
      "The site caches the list. It sorts projects by star count and then by the latest commit. Agent tools filter the same list by repository, language or search terms.",
  },
  {
    id: "ai",
    number: "08",
    name: "Terminal questions",
    position: [0, 3.8],
    height: 2.8,
    description:
      "The terminal sends questions you ask with qn to Anthropic's Claude Haiku. It uses public portfolio records to answer them.",
    detail:
      "Each question can have up to 600 characters. The server limits the reply length and allows two rounds of tool calls within 20 seconds. It sends no chat history. Closing the terminal cancels the request and clears the session.",
  },
  {
    id: "tools",
    number: "09",
    name: "Agent tools",
    position: [4.3, 3.8],
    height: 2.2,
    description:
      "The terminal and browsers that support WebMCP share ten read-only tools. They cover my profile, work history, education, articles, projects and résumé.",
    detail:
      "Each tool checks its inputs and searches local records or cached public data. Tools cannot open arbitrary links or change the site. Agents without WebMCP can use the JSON endpoints in /llms.txt.",
  },
];
