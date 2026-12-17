// GitHub's Website field accepts bare hostnames. Never use the repository's
// HTML/API URL or README links as the iframe source.
export function projectWebsite(value: unknown): string | null {
  if (typeof value !== "string") return null;
  const raw = value.trim();
  if (!raw || /[\\\s]/.test(raw) || raw.startsWith("/")) return null;
  try {
    const url = new URL(/^https?:\/\//i.test(raw) ? raw : "https://" + raw);
    if (
      url.username ||
      url.password ||
      !url.hostname.includes(".") ||
      /(^|\.)(localhost|local|internal)$|\.\d+$/i.test(url.hostname) ||
      url.port
    )
      return null;
    url.protocol = "https:";
    return url.href;
  } catch {
    return null;
  }
}

export const initialHeight = 72;
export const minimumHeight = 32;

// Streamlit needs third-party storage that is unavailable in the preview
// sandbox. Keep its original link usable while reading the project in place.
export function standaloneDemo(url: string | null) {
  return !!url && new URL(url).hostname.endsWith(".streamlit.app");
}

// Retain the chosen height on slow drags. Only a deliberate flick or
// dragging well below the minimum should dismiss the sheet.
export function settleSheet(height: number, travel: number, velocity: number) {
  if (height < 22 || (travel > 36 && velocity > 0.65)) return 0;
  if (height >= 94 || (travel < -36 && velocity < -0.65)) return 100;
  return Math.max(minimumHeight, Math.round(height));
}
