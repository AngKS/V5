export const STAMPS = [
  {
    id: "terminal",
    name: "Hidden terminal",
    symbol: ">_",
    description: "You opened the terminal.",
  },
  {
    id: "breach",
    name: "Breach mode",
    symbol: "◈",
    description: "You switched themes.",
  },
  {
    id: "engine",
    name: "Engine room",
    symbol: "</>",
    description: "You visited the engine room.",
  },
  {
    id: "lost",
    name: "Page not found",
    symbol: "[?]",
    description: "You found the 404 page.",
  },
] as const;
export type StampId = (typeof STAMPS)[number]["id"];
export const BREACH_REPLAY_EVENT = "v5:replay-breach";
export const STAMP_EVENT = "v5:discovery";
export const STAMP_KEY = "v5:discovery-stamps:v1";
let sessionStamps: StampId[] = [];
export function parseStamps(value: string | null): StampId[] {
  try {
    const parsed: unknown = JSON.parse(value || "[]");
    return Array.isArray(parsed)
      ? STAMPS.filter((stamp) => parsed.includes(stamp.id)).map(
          (stamp) => stamp.id,
        )
      : [];
  } catch {
    return [];
  }
}
export function readStamps(): StampId[] {
  try {
    sessionStamps = [
      ...new Set([
        ...sessionStamps,
        ...parseStamps(localStorage.getItem(STAMP_KEY)),
      ]),
    ];
  } catch {}
  return sessionStamps;
}
export function awardStamp(id: StampId) {
  const current = readStamps();
  if (current.includes(id)) return;
  sessionStamps = [...current, id];
  try {
    localStorage.setItem(STAMP_KEY, JSON.stringify(sessionStamps));
  } catch {}
  window.dispatchEvent(new CustomEvent(STAMP_EVENT, { detail: id }));
}
