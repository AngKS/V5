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
    name: "Design bench",
    position: [-4.3, -3.4],
    height: 2.2,
    description:
      "The interface uses locally hosted Barlow Condensed and DM Sans fonts, CSS layouts, and Motion for animation.",
    detail:
      "The factory is built with Three.js. Animation pauses offscreen and respects reduced-motion preferences. Its code loads separately from the homepage.",
  },
  {
    id: "render",
    number: "02",
    name: "Render press",
    position: [0, -3.4],
    height: 3.3,
    description:
      "Next.js App Router and React render the pages. TypeScript defines the content, component and API contracts.",
    detail:
      "The homepage fetches projects and writing in parallel, revalidates hourly, and uses client components for interactive features.",
  },
  {
    id: "delivery",
    number: "03",
    name: "Dispatch racks",
    position: [4.3, -3.4],
    height: 3.4,
    description:
      "Vercel builds and serves the site. Static assets use its delivery layer; Functions run the API routes.",
    detail:
      "Umami measures anonymous traffic and interactions. Vercel Speed Insights reports real-user performance. The resume PDF is served directly from this deployment.",
  },
  {
    id: "writing",
    number: "04",
    name: "Story mill",
    position: [-4.3, 0.2],
    height: 2.6,
    description:
      "Medium’s RSS feed supplies article titles, images, excerpts and links. Results are cached for an hour.",
    detail:
      "A bounded fetch timeout prevents a stalled feed from blocking the page. On failure, a dated preview snapshot is used. A successful empty response stays empty.",
  },
  {
    id: "archive",
    number: "05",
    name: "Evidence store",
    position: [0, 0.2],
    height: 2.2,
    description:
      "The resume is hosted at /resume.pdf. Public API responses include its extracted text, section names, page count and document hash.",
    detail:
      "Career information uses a dated, reviewed LinkedIn snapshot. Source dates and differences between documents are retained; LinkedIn is not automatically synced.",
  },
  {
    id: "security",
    number: "06",
    name: "Perimeter gate",
    position: [4.3, 0.2],
    height: 2.6,
    description:
      "Vercel Firewall limits AI questions to 30 per 60-second window using a trusted client-network key. IPv6 addresses are grouped by /64.",
    detail:
      "The API also checks origin, body size and question length. Failed limit checks block the request. Counters are regional and do not impose a global spending cap.",
  },
  {
    id: "github",
    number: "07",
    name: "Repository belt",
    position: [-4.3, 3.8],
    height: 2.3,
    description:
      "The project catalog comes from public GitHub repositories, excluding forks, archived repositories and empty projects.",
    detail:
      "Results are cached, ranked by stars and latest commit, then paginated. Agent tools filter the same catalog by repository, language or search terms.",
  },
  {
    id: "ai",
    number: "08",
    name: "Question reactor",
    position: [0, 3.8],
    height: 2.8,
    description:
      "The terminal’s qn command uses Anthropic Haiku to answer questions about the portfolio with its public evidence.",
    detail:
      "Questions are capped at 600 characters, with two tool-lookup rounds, bounded output and a 20-second deadline. No conversation history is sent. Closing the terminal cancels the request and clears the session.",
  },
  {
    id: "tools",
    number: "09",
    name: "Tool switchboard",
    position: [4.3, 3.8],
    height: 2.2,
    description:
      "Ten read-only WebMCP tools expose profile, career, education, writing, project and resume information. The terminal uses the same definitions.",
    detail:
      "Schemas validate inputs. Tools search bundled evidence and cached public data; they cannot fetch arbitrary URLs or modify the site. JSON endpoints and /llms.txt support agents without WebMCP.",
  },
];
