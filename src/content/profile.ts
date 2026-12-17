export const profile = {
  name: "Kah Shin",
  email: "hellokahshin@gmail.com",
  linkedin: "https://www.linkedin.com/in/kahshinang",
  github: "https://github.com/AngKS",
  medium: "https://medium.com/@bleb",
  resume: "/resume.pdf",
};
export const biography = {
  lead: "What can a computer vision model tell from a hand-drawn spiral?",
  research:
    "I tested whether a model could spot signs of Parkinson's disease in drawings. To understand its predictions, I used heatmaps to see which strokes mattered most.",
  work: "In the Singapore Army, I led a team that digitised paper forms and moved selected services to AWS. These days at GroundCrew.io, I design how clients verify their identity and sign documents online.",
  study:
    "At SUTD, I study Computer Science and Design and lead the AI Interest Group. I expect to graduate in 2029.",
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
      "I work remotely from Singapore as a freelance architect. I design how corporate clients verify their identity and how staff review and approve their documents.",
    current: true,
  },
  {
    role: "Seasonal specialist",
    company: "Apple",
    dates: "Since August 2026",
    description:
      "I work part time at Apple. I help customers choose products and services that fit how they use their devices.",
    current: true,
  },
  {
    role: "Seasonal specialist",
    company: "Apple",
    dates: "August 2025 to March 2026",
    description:
      "In this part-time role, I helped customers choose products that worked with the devices they already owned.",
    current: false,
  },
  {
    role: "Technical lead",
    company: "Singapore Army",
    dates: "August 2024 to July 2025",
    description:
      "Our supply unit still relied on paper forms. I led the team that digitised those records and managed our releases as we moved to serverless infrastructure on Amazon Web Services.",
    current: false,
  },
  {
    role: "Full stack developer",
    company: "Singapore Army",
    dates: "December 2023 to August 2024",
    description:
      "I used AWS CloudFormation to set up cloud resources and AWS Identity and Access Management to control who could use them.",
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
      "After my diploma, I returned to FWD on a full-time contract. I worked remotely from Singapore with regional product teams to add recommendations to the commerce platform.",
    current: false,
  },
  {
    role: "AI research and development",
    company: "FWD Insurance",
    dates: "January 2023 to February 2023",
    description:
      "I studied how computer vision and natural language processing could help verify identities. I also built a tool so VoiceBot testers could replay what they said alongside the transcript.",
    current: false,
  },
  {
    role: "Software engineering intern",
    company: "FWD Insurance",
    dates: "March 2022 to February 2023",
    description:
      "I spent a year working with teams across Southeast Asia on machine learning and FWD's commerce platform. One of my research questions was how to recognise frustration in Thai chatbot feedback.",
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
      "I joined Information Technology through the Early Admissions Exercise, then specialised in Data Science and Analytics. Through the Polytechnic Technology Programme, I joined FWD Group Innovations for my internship and final project.",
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
    description:
      "Lychee AI sits beside the page you're reading in Chrome, so you can ask about it without switching tabs.",
    contribution:
      "I added support for several AI providers and saved sessions so you can pick up where you left off. Lychee AI asks before it runs sensitive tools.",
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
      "Sundown helps nurses locate residents indoors using Bluetooth beacons and a live floor plan.",
    contribution:
      "I visited the nursing home to see how staff kept track of residents. Then I built the dashboard and the serverless service behind it.",
    outcome:
      "In our tests, the map showed each location less than three seconds after the signal.",
  },
  {
    id: "mocha-docs",
    name: "Mocha Docs",
    description:
      "With Mocha Docs, teams can search a stack of scanned paperwork and digital files in one place.",
    contribution:
      "As co-founder and CTO, I built the document processor and paired keyword search with semantic search so people could find a passage without knowing its exact wording.",
    outcome:
      "The enterprise client acquired the platform after a three-month pilot.",
  },
];

export const featuredProjects = [
  {
    repo: "Parkinsons_Disease_Experiment",
    title: "What a model sees in a spiral",
    category: "Computer vision and explainable AI",
    art: "vision",
    description:
      "I tested whether a model could detect signs of Parkinson's in hand-drawn spirals and meanders, then used heatmaps to see which strokes influenced its predictions.",
  },
  {
    repo: "melonspeak",
    title: "Listen to the page",
    category: "Browser tools and on-device AI",
    art: "sound",
    description:
      "MelonSpeak reads a paragraph or an entire page aloud. Once you've downloaded a voice, the speech model runs on your device.",
  },
  {
    repo: "Youtube-Utility-Microservice",
    title: "YouTube transcripts and summaries",
    category: "Infrastructure and developer tools",
    art: "system",
    description:
      "Looking for one point in a long video? This service turns a YouTube video into a transcript and a short summary.",
  },
] as const;
