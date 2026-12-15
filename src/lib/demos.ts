// Only visitor-facing pages reviewed in an actual cross-origin frame belong here.
// Repository metadata and generated text must never supply the frame URL.
export const demos = [
  {
    repo: "SUTD-Git-Gud-2026-Workshop",
    name: "Git Gud",
    title: "Git Gud · Bounty wall",
    url: "https://angks.github.io/SUTD-Git-Gud-2026-Workshop/",
  },
  {
    repo: "SUTD-ReQuest",
    name: "ReQuest",
    title: "ReQuest · Helper console",
    url: "https://angks.github.io/SUTD-ReQuest/",
  },
  {
    repo: "PolyHack2023_DevBeans",
    name: "Mindful Beans",
    title: "Mindful Beans · Project page",
    url: "https://angks.github.io/PolyHack2023_DevBeans/",
  },
  {
    repo: "BED-Workshop",
    name: "S.E.E.D.",
    title: "S.E.E.D. · Workshop notes",
    url: "https://angks.github.io/BED-Workshop/",
  },
] as const;
export type Demo = (typeof demos)[number];
export function findDemo(repo: string) {
  return demos.find((item) => item.repo === repo);
}
export function standalone(repo: string) {
  switch (repo) {
    case "BED-React-Store":
      return "https://bed-react-store.netlify.app/";
    case "PolyHack2023_DevBeans":
      return "https://mindful-beans.netlify.app/";
    case "InfinityPacific":
      return "https://angks.github.io/InfinityPacific/";
    case "SUTD-DDW-Midterm-Revision":
      return "https://sutd-ddw-midterm-revision.streamlit.app/";
    case "SUTD-Computational-Thinking-for-Design-1D-Project":
      return "https://angks-sutd-ctd.streamlit.app/";
  }
}
