import Parser from "rss-parser";
import { writingSnapshot } from "../content/writing-snapshot";
import { profile as portfolioProfile } from "../content/profile";
export type Article = {
  title: string;
  url: string;
  date: string;
  excerpt: string;
  cover: string | null;
};

function safeHttpsUrl(value: string): string | null {
  try {
    const url = new URL(value.replace(/&amp;/g, "&"));
    return url.protocol === "https:" && !url.username && !url.password
      ? url.href
      : null;
  } catch {
    return null;
  }
}

function coverFromHtml(html: string): string | null {
  for (const match of html.matchAll(/<img\b[^>]*>/gi)) {
    const tag = match[0];
    // Ignore tracking pixels in syndicated content.
    if (/\b(?:width|height)\s*=\s*["']?1(?:["'\s>])/i.test(tag)) continue;
    const source = tag.match(/\bsrc\s*=\s*(?:"([^"]*)"|'([^']*)'|([^\s>]+))/i);
    const url = source && safeHttpsUrl(source[1] ?? source[2] ?? source[3]);
    if (url) return url;
  }
  return null;
}

function storyLocation(url: string): string {
  const { origin, pathname } = new URL(url);
  return origin + pathname;
}

const editorialExcerpts = new Map(
  writingSnapshot.articles.map(({ url, excerpt }) => [
    storyLocation(url),
    excerpt,
  ]),
);

export async function parseWritingFeed(xml: string): Promise<Article[]> {
  const feed = await new Parser().parseString(xml);
  const seen = new Set<string>();
  return feed.items
    .flatMap((item) => {
      const url = item.link && safeHttpsUrl(item.link);
      if (!item.title || !url || seen.has(url)) return [];
      seen.add(url);
      const html = item["content:encoded"] || item.content || "";
      let excerpt = (
        item["content:encodedSnippet"] ||
        item.contentSnippet ||
        ""
      )
        .replace(/\s+/g, " ")
        .trim();
      if (excerpt.startsWith(item.title))
        excerpt = excerpt.slice(item.title.length).trim();
      if (excerpt.length > 200) {
        excerpt = `${excerpt
          .slice(0, 200)
          .replace(/\s+\S*$/, "")
          .trimEnd()}…`;
      }
      return [
        {
          title: item.title,
          url,
          date:
            item.isoDate && !Number.isNaN(Date.parse(item.isoDate))
              ? new Date(item.isoDate).toLocaleDateString("en-GB", {
                  month: "short",
                  year: "numeric",
                  timeZone: "UTC",
                })
              : "On Medium",
          excerpt: editorialExcerpts.get(storyLocation(url)) ?? excerpt,
          cover: coverFromHtml(html),
        },
      ];
    })
    .slice(0, 10);
}
export type Writing = {
  url: string | null;
  articles: Article[];
  snapshotAsOf?: string;
  availability:
    | "not_configured"
    | "invalid_configuration"
    | "available"
    | "empty"
    | "unavailable";
};

export async function fetchWriting(
  configured = process.env.MEDIUM_PROFILE_URL ?? portfolioProfile.medium,
): Promise<Writing> {
  if (!configured)
    return { url: null, articles: [], availability: "not_configured" };
  let profile: URL;
  try {
    profile = new URL(configured);
    if (
      profile.protocol !== "https:" ||
      (profile.hostname !== "medium.com" &&
        !profile.hostname.endsWith(".medium.com")) ||
      profile.username ||
      profile.password ||
      profile.port
    )
      throw new Error("Invalid Medium URL");
  } catch {
    return { url: null, articles: [], availability: "invalid_configuration" };
  }
  const url = profile.origin + profile.pathname;
  const feedUrl =
    profile.hostname === "medium.com"
      ? `${profile.origin}/feed${profile.pathname.replace(/\/$/, "")}`
      : `${profile.origin}/feed`;
  try {
    const response = await fetch(feedUrl, {
      next: { revalidate: 3600 },
      signal: AbortSignal.timeout(5000),
      redirect: "error",
    });
    if (!response.ok) throw new Error("Feed unavailable");
    const articles = await parseWritingFeed(await response.text());
    return {
      url,
      articles,
      availability: articles.length ? "available" : "empty",
    };
  } catch {
    // A transient RSS failure must not erase already-verified published stories.
    // Never use this owner's snapshot for a different configured profile.
    if (url.replace(/\/$/, "") === writingSnapshot.profile)
      return {
        url,
        articles: writingSnapshot.articles,
        availability: "unavailable",
        snapshotAsOf: writingSnapshot.checkedAt,
      };
    return { url, articles: [], availability: "unavailable" };
  }
}

// One public feed per process: coalesce concurrent readers and avoid reparsing
// cached RSS for every agent request. Failed feeds retry after only 15 seconds.
export function createWritingReader(load = fetchWriting, now = Date.now) {
  let cached:
    { key: string; expires: number; value: Promise<Writing> } | undefined;
  return (profile: string) => {
    if (cached?.key === profile && cached.expires > now()) return cached.value;
    const entry = { key: profile, expires: Infinity, value: load(profile) };
    cached = entry;
    entry.value.then(
      (result) => {
        entry.expires =
          now() +
          (result.availability === "available" ||
          result.availability === "empty"
            ? 60_000
            : 15_000);
      },
      () => {
        if (cached === entry) cached = undefined;
      },
    );
    return entry.value;
  };
}
const readWriting = createWritingReader();
export function getWriting() {
  return readWriting(process.env.MEDIUM_PROFILE_URL ?? portfolioProfile.medium);
}
