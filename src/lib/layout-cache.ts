import { localView, readSurface, updateSurface } from "./playground";
import { restoreView, type View } from "./view-plan";

type Layout = ReturnType<typeof readSurface>;
type Entry = {
  expires: number;
  before: string;
  after: string;
  layout: Layout;
  local?: { plan: string; choice: number; pinned?: number };
};
const context = (view: View) =>
  JSON.stringify(restoreView(JSON.stringify(view)));
const lifetime = 5 * 60_000;

// No query or reply is written to disk. An exact normalized match is required.
// Different date ranges, projects, negations and languages must never collide.
export async function queryKey(query: string) {
  if (!globalThis.crypto?.subtle) return;
  try {
    const normalized = query.normalize("NFKC").trim().replace(/\s+/g, " ");
    const bytes = await crypto.subtle.digest(
      "SHA-256",
      new TextEncoder().encode(normalized),
    );
    return Array.from(new Uint8Array(bytes), (x) =>
      x.toString(16).padStart(2, "0"),
    ).join("");
  } catch {
    return;
  }
}

export class LayoutCache {
  private entries = new Map<string, Entry>();
  constructor(private now = Date.now) {}
  clear() {
    this.entries.clear();
  }
  get(key: string | undefined, view: View, query?: string) {
    if (!key) return;
    const item = this.entries.get(key);
    if (!item) return;
    if (item.expires <= this.now()) {
      this.entries.delete(key);
      return;
    }
    const current = context(view);
    // Intervening questions are harmless for a local answer if the same
    // question still produces exactly the same search and layout inputs.
    // Provider responses always require the original or resulting view.
    if (current !== item.before && current !== item.after) {
      if (
        !query ||
        !item.local ||
        item.local.pinned !== (view.pinned ? view.layout : undefined)
      )
        return;
      if (
        item.local.plan !== context(localView(query, view, item.local.choice))
      )
        return;
    }
    this.entries.delete(key);
    this.entries.set(key, item);
    return readSurface(updateSurface(item.layout.view, item.layout.answer));
  }
  put(key: string | undefined, view: View, layout: Layout, plan?: View) {
    if (!key) return;
    const output = view.pinned
      ? { ...layout.view, layout: view.layout, pinned: true }
      : layout.view;
    this.entries.delete(key);
    if (this.entries.size >= 24)
      this.entries.delete(this.entries.keys().next().value!);
    this.entries.set(key, {
      expires: this.now() + lifetime,
      before: context(view),
      after: context(output),
      local: plan
        ? {
            plan: context(plan),
            choice: plan.layout,
            pinned: view.pinned ? view.layout : undefined,
          }
        : undefined,
      layout: readSurface(updateSurface(layout.view, layout.answer)),
    });
  }
}
