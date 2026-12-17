export const interests = [
  {
    kind: "agents",
    name: "AI agents",
    project: "Lychee AI",
    station: "Browser tools",
    description:
      "I built Lychee AI to work beside the page you're reading in Chrome. It asks before it runs sensitive tools.",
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
      "Which strokes mattered most to the model? I used HiResCAM heatmaps to trace its prediction back to the drawing.",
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
      "I visited a nursing home to see how staff located residents. That visit informed the live floor plan I designed for Sundown.",
  },
  {
    kind: "human",
    name: "People working with AI",
    project: "FWD VoiceBot",
    station: "Speech testing",
    description:
      "I added audio playback to the chat history so testers could hear exactly where a VoiceBot transcript went wrong.",
  },
] as const;
