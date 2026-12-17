export const interests = [
  {
    kind: "agents",
    name: "AI agents",
    project: "Lychee AI",
    station: "Browser tools",
    description:
      "I built a Chrome assistant that asks for permission before it runs sensitive tools.",
  },
  {
    kind: "vision",
    name: "Computer vision",
    project: "NewHandPD",
    station: "Image analysis",
    description:
      "I tested whether a model can detect signs of Parkinson's in hand-drawn spirals and meanders.",
  },
  {
    kind: "explain",
    name: "Explainable AI",
    project: "HiResCAM",
    station: "Model testing",
    description:
      "I used heatmaps to see which parts of a drawing affected a model's prediction.",
  },
  {
    kind: "infra",
    name: "Infrastructure engineering",
    project: "Singapore Army",
    station: "Cloud services",
    description:
      "I led a logistics team's move to serverless infrastructure on Amazon Web Services.",
  },
  {
    kind: "design",
    name: "Design thinking",
    project: "Sundown",
    station: "Field research",
    description:
      "I studied how nurses locate residents before I designed a dashboard with a live floor plan.",
  },
  {
    kind: "human",
    name: "People working with AI",
    project: "FWD VoiceBot",
    station: "Speech testing",
    description:
      "I built a tool that lets testers replay a recording and check the transcript against it.",
  },
] as const;
