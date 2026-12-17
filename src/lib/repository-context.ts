import { type RepoInfo, type Source, urlFor } from "./view-plan";

function plain(text: string) {
  return text
    .replace(/^>\s*/gm, "")
    .replace(/!\[[^\]]*\]\([^)]*\)/g, "")
    .replace(/\[([^\]]+)\]\([^)]*\)/g, "$1")
    .replace(/<[^>]+>/g, "")
    .replace(/[*_`#]/g, "")
    .replace(/\s+/g, " ")
    .trim();
}
function section(doc: string, titles: RegExp) {
  const group = doc
    .split(/^##\s+/m)
    .slice(1)
    .find((group) => titles.test(group.split("\n")[0].trim()));
  if (!group) return [];
  const lines = group
    .slice(group.indexOf("\n") + 1)
    .split(/^[-*]\s+|\n(?=\|)|\n\n/gm);
  return lines
    .map((line) =>
      plain(line.replace(/^\||\|$/g, "").replace(/\s*\|\s*/g, " · ")),
    )
    .filter(
      (line) =>
        line.length > 25 && line.length < 450 && !/https?:|^-+|^#/.test(line),
    )
    .slice(0, 4);
}
export function extract(
  source: Source,
  markdown: string,
  origin: RepoInfo["source"],
): RepoInfo | null {
  const doc = markdown
    .slice(0, 80000)
    .replace(/\r/g, "")
    .replace(/```[\s\S]*?```/g, "");
  const headings = [...doc.matchAll(/^#{2,3}\s+(.+)$/gm)]
    .map((m) => plain(m[1]))
    .filter(
      (s) =>
        s.length > 2 &&
        s.length < 72 &&
        !/navigation|footer|sign up|sign in|repository files|releases|contributors|packages|languages|resources/i.test(
          s,
        ),
    );
  const paragraphs = doc
    .split(/\n\s*\n/)
    .map(plain)
    .filter(
      (t) =>
        t.length > 56 &&
        t.length < 850 &&
        !/https?:|\||^[-$]|skip to content|sign in|github, inc|notifications|cookies|search code|^npm |^git clone/i.test(
          t,
        ),
    );
  if (!paragraphs.length) return null;
  const implementation = section(
    doc,
    /^(architecture|project layout|tech stack|stack)$/i,
  );
  const features = section(doc, /^(features|key features|our solution)$/i);
  const short = (t: string) =>
    t.length > 380 ? t.slice(0, 377).replace(/\s+\S*$/, "") + "…" : t;
  return {
    repo: source.repo,
    summary: short(paragraphs[0]),
    excerpt: short(implementation[0] ?? source.detail),
    implementation,
    features,
    headings: [...new Set(headings)].slice(0, 6),
    source: origin,
  };
}
// Accept a hostname copied from a dashboard, while keeping requests HTTPS-only.
export function firecrawlBase(value: string) {
  const address = value
    .trim()
    .replace(/^(['"])(.*)\1$/, "$2")
    .trim();
  if (!address || address.startsWith("/") || address.includes("\\"))
    throw Error("Invalid Firecrawl host");
  const base = new URL(
    address.includes("://") ? address : "https://" + address,
  );
  if (
    base.protocol !== "https:" ||
    base.username ||
    base.password ||
    base.search ||
    base.hash
  )
    throw Error("Expected HTTPS origin");
  return base;
}
export async function readRepository(item: Source): Promise<RepoInfo> {
  const key = process.env.FIRECRAWL_API_KEY?.trim();
  if (key && process.env.FIRECRAWL_API_URL) {
    try {
      const base = firecrawlBase(process.env.FIRECRAWL_API_URL);
      const res = await fetch(new URL("/v2/scrape", base), {
        method: "POST",
        redirect: "error",
        headers: {
          "Content-Type": "application/json",
          Authorization: "Bearer " + key,
        },
        body: JSON.stringify({
          url: urlFor(item),
          formats: ["markdown"],
          onlyMainContent: true,
          includeTags: ["article.markdown-body"],
        }),
        signal: AbortSignal.timeout(6500),
      });
      if (res.ok) {
        const result = await res.json();
        if (result.success && typeof result.data?.markdown === "string") {
          const info = extract(item, result.data.markdown, "Firecrawl");
          if (info) return info;
        }
      }
    } catch {
      /* Use the same public repository directly when the crawler is offline. */
    }
  }
  try {
    const res = await fetch(
      "https://raw.githubusercontent.com/AngKS/" +
        item.repo +
        "/HEAD/README.md",
      { redirect: "error", signal: AbortSignal.timeout(4500) },
    );
    if (res.ok) {
      const info = extract(item, await res.text(), "GitHub");
      if (info) return info;
    }
  } catch {
    /* The curated summary is also available offline. */
  }
  return {
    repo: item.repo,
    summary: item.summary,
    excerpt: item.detail,
    headings: [],
    implementation: [],
    features: [],
    source: "Portfolio",
  };
}
