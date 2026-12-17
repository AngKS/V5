export const profile = {
  name: "Kah Shin",
  email: "hellokahshin@gmail.com",
  linkedin: "https://www.linkedin.com/in/kahshinang",
  github: "https://github.com/AngKS",
  medium: "https://medium.com/@bleb",
  resume: "/resume.pdf",
};
export const biography = {
  lead: "I study how computer vision models make predictions.",
  research:
    "In an experiment on Parkinson's disease, I used heatmaps to see which parts of a hand-drawn spiral affected the result.",
  work: "I led a move to Amazon Web Services for an Army logistics team. At GroundCrew.io, I design how clients sign up and submit documents.",
  study:
    "I lead the AI Interest Group at the Singapore University of Technology and Design. I expect to graduate in 2029.",
};
export type Experience = {
  role: string;
  company: string;
  dates: string;
  description: string;
  current: boolean;
};
// Manually reviewed public LinkedIn profile; not an automatic sync.
export const linkedinSnapshot = {
  source: profile.linkedin,
  checkedAt: "2026-11-03",
  note: "Kah Shin reported these roles on LinkedIn. The site uses a copy dated 3 November 2026. A current role means he held it on that date. The site does not sync with LinkedIn.",
};
export const experience: Experience[] = [
  {
    role: "Solutions architect",
    company: "GroundCrew.io",
    dates: "Since October 2026",
    description:
      "I work remotely as a freelance architect in Singapore. I design identity checks and document approvals for corporate clients.",
    current: true,
  },
  {
    role: "Seasonal specialist",
    company: "Apple",
    dates: "Since August 2026",
    description:
      "I work part time and help customers choose Apple products and services.",
    current: true,
  },
  {
    role: "Seasonal specialist",
    company: "Apple",
    dates: "August 2025 to March 2026",
    description:
      "I worked part time and helped customers choose products that worked with their devices.",
    current: false,
  },
  {
    role: "Technical lead",
    company: "Singapore Army",
    dates: "August 2024 to July 2025",
    description:
      "I led a supply unit's technology team. We replaced paper forms with digital records. I managed releases and our move to serverless infrastructure on Amazon Web Services.",
    current: false,
  },
  {
    role: "Full stack developer",
    company: "Singapore Army",
    dates: "December 2023 to August 2024",
    description:
      "My cloud development role covered AWS CloudFormation and AWS Identity and Access Management.",
    current: false,
  },
  {
    role: "Enlistee",
    company: "Singapore Army",
    dates: "September 2023 to December 2023",
    description: "I began full-time national service in Singapore.",
    current: false,
  },
  {
    role: "Full stack engineer",
    company: "FWD Insurance",
    dates: "July 2023 to September 2023",
    description:
      "I worked remotely in Singapore on a full-time contract. I helped product teams add recommendations to the commerce platform.",
    current: false,
  },
  {
    role: "AI research and development",
    company: "FWD Insurance",
    dates: "January 2023 to February 2023",
    description:
      "I studied identity verification with computer vision and natural language processing. I built an internal tool to test a voice assistant.",
    current: false,
  },
  {
    role: "Software engineering intern",
    company: "FWD Insurance",
    dates: "March 2022 to February 2023",
    description:
      "I helped teams in Southeast Asia use machine learning and develop the commerce platform.",
    current: false,
  },
];
export const education = [
  {
    institution: "Singapore University of Technology and Design",
    qualification: "Bachelor of Engineering, Computer Science and Design",
    dates: "Since 2025, expected graduation in May 2029",
    status: "in_progress",
    expectedCompletion: "2029-05",
    activities: ["President, SUTD AI Interest Group"],
    description:
      "Kah Shin's LinkedIn profile lists early matriculation in January 2025. His résumé lists September 2025 as the start of the degree.",
  },
  {
    institution: "Singapore Polytechnic",
    qualification: "Diploma, Applied AI & Analytics",
    dates: "April 2020 to April 2023",
    status: "past",
    activities: [
      "President, SP Aikido Club, April 2021 to April 2022",
      "Cadet lieutenant, National Cadet Corps Singapore, October 2021",
    ],
    description:
      "I joined the Information Technology course through the Early Admissions Exercise. I specialised in Data Science and Analytics. The Polytechnic Technology Programme placed me with FWD Group Innovations for my internship and final project.",
  },
] as const;
export const selectedWork: ReadonlyArray<{
  repo?: string;
  id: string;
  name: string;
  description: string;
  contribution: string;
  outcome: string;
  link?: { label: string; href: string };
}> = [
  {
    id: "lychee-ai",
    repo: "custom-agentic-browser-panel",
    name: "Lychee AI",
    description: "Lychee AI reads the current page in Chrome's side panel.",
    contribution:
      "I added support for several AI providers. The extension saves sessions so you can resume work. It asks for permission before it runs sensitive tools.",
    outcome: "I published Lychee AI on the Chrome Web Store.",
    link: {
      label: "View Lychee AI on the Chrome Web Store",
      href: "https://chromewebstore.google.com/detail/lychee-ai/jijmdjncddemapjkbidjdbfbjmonagpn",
    },
  },
  {
    id: "sundown",
    name: "Sundown",
    description:
      "Sundown uses Bluetooth beacons to show indoor locations on a nursing home's floor plan.",
    contribution:
      "I studied how staff worked on site. I built the dashboard and the serverless system that sent it location updates.",
    outcome:
      "In our tests, the dashboard showed each location less than three seconds after the signal.",
  },
  {
    id: "mocha-docs",
    name: "Mocha Docs",
    description:
      "Teams use Mocha Docs to search scanned and digital documents.",
    contribution:
      "I co-founded Mocha Docs and led engineering. I built the document processor and combined keyword search with semantic search.",
    outcome:
      "The enterprise client acquired the platform after a three-month pilot.",
  },
];

export const featuredProjects = [
  {
    repo: "Parkinsons_Disease_Experiment",
    title: "Parkinson's research with hand drawings",
    category: "Computer vision and explainable AI",
    art: "vision",
    description:
      "I tested whether a model can detect signs of Parkinson's in drawings of spirals and meanders. Heatmaps showed which parts of each drawing affected the prediction.",
  },
  {
    repo: "melonspeak",
    title: "Web page reader",
    category: "Browser tools and on-device AI",
    art: "sound",
    description:
      "MelonSpeak reads web pages aloud. The speech model runs on your device.",
  },
  {
    repo: "Youtube-Utility-Microservice",
    title: "YouTube transcripts and summaries",
    category: "Infrastructure and developer tools",
    art: "system",
    description:
      "This service transcribes YouTube videos and summarises the transcripts.",
  },
] as const;
