// Requests stay on fixed public GitHub hosts. No visitor text or credentials
// are forwarded. Only repositories in the public catalog can use this path.
export function validRepo(name: string) {
  return /^[\w.-]{1,100}$/.test(name) && name !== "." && name !== "..";
}

export async function projectReadme(repo: string): Promise<string | null> {
  if (!validRepo(repo)) return null;
  const signal = AbortSignal.timeout(6500);
  // GitHub's README endpoint resolves variants such as ReadME.md, as well as
  // docs/ and .github/. The raw CDN covers typical repositories without quota.
  for (const path of [
    "https://raw.githubusercontent.com/AngKS/" + repo + "/HEAD/README.md",
    // Most of the older coursework uses this casing. Try the CDN before spending API quota.
    "https://raw.githubusercontent.com/AngKS/" + repo + "/HEAD/ReadME.md",
    "https://api.github.com/repos/AngKS/" + repo + "/readme",
  ]) {
    try {
      const api = path.startsWith("https://api.");
      const response = await fetch(path, {
        signal,
        redirect: "error",
        next: { revalidate: 3600 },
      });
      if (
        !response.ok ||
        Number(response.headers.get("content-length")) > 250000
      )
        continue;
      let raw: string;
      if (api) {
        const data = await response.json();
        if (
          data.encoding !== "base64" ||
          typeof data.content !== "string" ||
          data.content.length > 220000
        )
          continue;
        raw = Buffer.from(data.content, "base64").toString("utf8");
      } else raw = await response.text();
      if (raw.trim() && !raw.includes("\0") && !/^\s*<!doctype html/i.test(raw))
        return raw.trim().slice(0, 100000);
    } catch {
      if (signal.aborted) break;
    }
  }
  return null;
}
