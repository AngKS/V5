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
      "I paired bold Barlow Condensed headlines with DM Sans for the smaller print. I host both fonts here and use CSS for layout and Motion for animation.",
    detail:
      "I built this factory in Three.js. Your browser only loads its code when you visit the engine room. The animation pauses off screen and respects your reduced motion settings.",
  },
  {
    id: "render",
    number: "02",
    name: "Page rendering",
    position: [0, -3.4],
    height: 3.3,
    description:
      "I use React and the Next.js App Router for the interactive pages. Field notes uses static HTML so you can jump straight to a story without waiting for React.",
    detail:
      "The home page fetches projects and articles in parallel and refreshes them hourly. TypeScript defines the data each component and API accepts.",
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
      "When I publish on Medium, this site picks up the title, image, excerpt and link through my feed. It keeps a copy for an hour.",
    detail:
      "If Medium takes too long to respond or the request fails, you can still read the saved previews. An empty feed leaves the section blank.",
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
      "I pull my project list straight from GitHub, leaving out forks, archived repositories and empty projects.",
    detail:
      "The most starred projects appear first, with the latest commit breaking ties. The agent tools search that same cached list by repository, language or keyword.",
  },
  {
    id: "ai",
    number: "08",
    name: "Terminal questions",
    position: [0, 3.8],
    height: 2.8,
    description:
      "When you ask a question with qn, the terminal sends it to Anthropic's Claude Haiku. It can look up the answer in my public portfolio records.",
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
