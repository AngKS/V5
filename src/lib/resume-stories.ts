import { fwdNoteSlugs } from "../content/knowledge";
import type { Block, View } from "./view-plan";

// Bounded selection IDs are the only résumé state stored in a layout.
// Copy is based on public/resume.pdf. Keep job stints and proposed outcomes distinct.
export const spotlights = [
  "groundcrew",
  "apple",
  "mindef",
  "fwd",
  "mocha",
  "intern",
  "lychee",
  "sundown",
  "dothi",
  "sutd",
  "poly",
  "languages",
  "ml",
  "llms",
  "data",
  "devops",
  "web",
  "design",
  "showcase",
  "grant",
  "hack",
  "service",
  "polyhack",
] as const;
export type Spotlight = (typeof spotlights)[number];

export const jobs = [
  {
    id: "groundcrew",
    org: "GroundCrew.io",
    title: "Solutions architect",
    period: "Since October 2026",
    type: "Remote contract",
    story:
      "Kah Shin designs client onboarding and compliance systems at GroundCrew.io. The systems use AI to help corporate services teams check client documents.",
    points: [
      "I designed a sign-up process where clients verify their identity and complete anti-money laundering certification.",
      "I mapped how staff draft and approve client documents. I also planned how clients sign them online.",
    ],
    tools: "AI agents · Document automation · Identity checks",
  },
  {
    id: "apple",
    org: "Apple Retail",
    title: "Seasonal sales specialist",
    period: "August 2025 to March 2026",
    type: "Part-time",
    story:
      "Kah Shin advised customers on Apple products and services during a fixed-term retail role.",
    points: [
      "I helped customers choose products and services that worked with their devices.",
    ],
    tools: "Customer experience · Retail technology",
  },
  {
    id: "mindef",
    org: "MINDEF / SAF",
    title: "Full stack developer",
    period: "November 2023 to July 2025",
    type: "National Service · Supply Base North",
    story:
      "Kah Shin led eight people at Supply Base North. The team digitised more than 60% of the unit's paper records and workflows.",
    points: [
      "I led a team of eight. We digitised more than 60% of the unit's paper records and workflows.",
      "I reviewed progress and system health with base command each week.",
      "I managed the product requirements, releases and monthly maintenance.",
    ],
    tools: "AWS · Node.js · Vue · Terraform",
  },
  {
    id: "fwd",
    org: "FWD Group",
    title: "Full stack software engineer",
    period: "July to September 2023",
    type: "Full-time contract · Innovation",
    story:
      "At FWD, Kah Shin worked with product teams across Southeast Asia on product recommendations and a customer support chatbot.",
    points: [
      "I worked with regional product owners to add product recommendations.",
      "I maintained a chatbot that answered thousands of customer questions a day.",
    ],
    tools: "AWS · Serverless · Node.js · Vue · NLP",
  },
  {
    id: "mocha",
    org: "Mocha Docs",
    title: "Co-founder and chief technology officer",
    period: "2023",
    type: "Enterprise search",
    story:
      "Kah Shin co-founded Mocha Docs. Hundreds of employees tested it in a three-month pilot. The client then acquired the platform.",
    points: [
      "I built a service that extracted text from scans and digital documents.",
      "I combined keyword and semantic search. GPT used the search results to answer questions.",
      "The client acquired the platform after a three-month pilot.",
    ],
    tools: "OCR · FAISS · Hybrid retrieval · GPT",
  },
  {
    id: "intern",
    org: "FWD Group",
    title: "Full stack AI engineering intern",
    period: "March 2022 to February 2023",
    type: "Polytechnic Technology Programme",
    story:
      "During his year at FWD, Kah Shin connected the Fi Chatbot interface to AI services. He presented his research to engineering leads.",
    points: [
      "I built and released updates to Fi Chatbot.",
      "I researched how computer vision and natural language processing can help verify customer identities.",
    ],
    tools: "Computer vision · NLP · AWS · Vue",
  },
] as const;

export const cases = [
  {
    id: "lychee",
    name: "Lychee AI",
    topic: "Browser assistant",
    metric: "30+",
    unit: "tools",
    story:
      "Lychee AI runs in Chrome's side panel. It asks for permission before it takes a sensitive action on a page.",
    steps: [
      ["Read", "The extension reads page text, screenshots and documents."],
      [
        "Decide",
        "The assistant uses the Vercel AI SDK to select a tool. It asks for permission before sensitive actions.",
      ],
      [
        "Recover",
        "The extension saves progress on the device so users can resume an interrupted task.",
      ],
    ],
    stack: "React · TypeScript · MCP · QuickJS-WASM · IndexedDB",
  },
  {
    id: "sundown",
    name: "Sundown",
    topic: "Indoor positioning",
    metric: "<3s",
    unit: "in project tests",
    story:
      "Sundown uses Bluetooth signals to locate patients indoors. In project tests, the dashboard showed a location less than three seconds after the signal.",
    steps: [
      [
        "Observe",
        "Kah Shin visited the nursing home to learn how staff located patients.",
      ],
      [
        "Locate",
        "Sundown estimates a position by comparing the strength of signals from nearby beacons.",
      ],
      [
        "Display",
        "A service on Amazon Web Services sends updates over WebSockets. The dashboard plots each location on a floor plan.",
      ],
    ],
    stack: "ESP32-C6 · Vue · SQS · Lambda · DynamoDB · EventBridge",
  },
  {
    id: "dothi",
    name: "DoThi AI",
    topic: "Urban planning in Hanoi",
    metric: "2",
    unit: "weeks",
    story:
      "Kah Shin led the technical design of DoThi AI in Hanoi. The team proposed a simulation to estimate how new developments affect traffic.",
    steps: [
      [
        "Reframe",
        "The team focused on how new developments affect traffic. Its first idea was to route existing traffic.",
      ],
      [
        "Simulate",
        "The team proposed that planners test a development plan before approval.",
      ],
      [
        "Pitch",
        "The team proposed a $30,000 software project to faculty and industry reviewers.",
      ],
    ],
    stack: "SUTD and VinUniversity · Traffic simulation · Software proposal",
  },
] as const;

export const awards = [
  {
    id: "grant",
    story:
      "The SUTD Baby Shark Fund awarded Sundown a micro-innovation grant in July 2026.",
    name: "SUTD Baby Shark Fund",
    result: "Micro-Innovation Grant",
    date: "July 2026",
    note: "Sundown · BSF2K",
  },
  {
    id: "showcase",
    story:
      "Sundown received 5 nominations at the SUTD IDeA Showcase. One was for the LKYCIC Design AI Award.",
    name: "SUTD IDeA Showcase",
    result: "5 nominations",
    date: "Sundown",
    note: "One nomination was for the LKYCIC Design AI Award.",
  },
  {
    id: "service",
    story:
      "Kah Shin reached the final of the Public Service Innovation Challenge in August 2024.",
    name: "Public Service Innovation Challenge",
    result: "Finalist",
    date: "August 2024",
    note: "",
  },
  {
    id: "hack",
    story: "Kah Shin was first runner-up at HackSingapore in June 2024.",
    name: "HackSingapore",
    result: "First runner-up",
    date: "June 2024",
    note: "",
  },
  {
    id: "polyhack",
    story: "Kah Shin received a merit award at HKU PolyHack in July 2023.",
    name: "HKU PolyHack",
    result: "Merit Award",
    date: "July 2023",
    note: "",
  },
] as const;

export const skillAreas = [
  {
    id: "languages",
    title: "Languages",
    heading: "Languages",
    summary:
      "Kah Shin writes code in Python, JavaScript, TypeScript, Swift and SQL. He also uses HTML, CSS and Markdown.",
  },
  {
    id: "ml",
    title: "AI & Machine Learning",
    heading: "AI and machine learning",
    summary:
      "Kah Shin works on computer vision, natural language processing and reinforcement learning. He uses PyTorch, TensorFlow and Keras.",
  },
  {
    id: "llms",
    title: "Generative AI & LLMs",
    heading: "Generative AI and language models",
    summary:
      "Kah Shin works on document retrieval, model fine-tuning and tool use. He used the Vercel AI SDK and the Model Context Protocol in Lychee AI.",
  },
  {
    id: "data",
    title: "Data Engineering & Analytics",
    heading: "Data engineering and analytics",
    summary:
      "Kah Shin analyses data with pandas and NumPy. He uses Apache Spark to process data and Tableau to plot results.",
  },
  {
    id: "devops",
    title: "MLOps & DevOps",
    heading: "MLOps and DevOps",
    summary:
      "Kah Shin used Terraform to set up infrastructure on Amazon Web Services at MINDEF. He also works with Docker and automated build and deployment pipelines.",
  },
  {
    id: "web",
    title: "Web & App Development",
    heading: "Web and app development",
    summary:
      "Kah Shin builds interfaces with React, Vue and SwiftUI. He uses Node.js and Express for server code.",
  },
  {
    id: "design",
    title: "Design",
    heading: "Design",
    summary:
      "Kah Shin designs interfaces and graphics with Figma, Adobe XD, Photoshop and Canva.",
  },
] as const;

export function resumeStory(
  text: string,
): { block: Block; spotlight?: Spotlight } | undefined {
  const q = text.toLowerCase();
  const focused = fwdNoteSlugs(q);
  const employer: Spotlight | undefined = /\b(groundcrew|ground crew)\b/.test(q)
    ? "groundcrew"
    : /\b(army|saf|mindef|supply base)\b/.test(q)
      ? "mindef"
      : /\bapple\b(?! pencil)/.test(q)
        ? "apple"
        : focused[0] === "fwd-contract"
          ? "fwd"
          : focused.length > 0
            ? "intern"
            : /\bfwd\b/.test(q)
              ? "fwd"
              : /\bmocha\b/.test(q)
                ? "mocha"
                : undefined;
  const project = cases.find((item) => q.includes(item.id))?.id;
  if (
    /\b(achievements?|awards?|grants?|nominations?|competitions?|hackathons?|hacksingapore|polyhack|finalist|baby shark|showcase|did he win)\b/.test(
      q,
    )
  )
    return {
      block: "Achievements",
      spotlight: /polyhack/.test(q)
        ? "polyhack"
        : /hacksingapore/.test(q)
          ? "hack"
          : /nomination|showcase/.test(q)
            ? "showcase"
            : /finalist|public service/.test(q)
              ? "service"
              : /grant|baby shark/.test(q)
                ? "grant"
                : undefined,
    };
  if (
    /\b(leadership|lead teams?|lead at|led|manage[ds]? (?:a |the )?(?:people|teams?)|president|ai interest group|team size|cto|co-?founder)\b/.test(
      q,
    )
  )
    return {
      block: "Leadership",
      spotlight:
        employer ??
        project ??
        (/president|sutd|interest group/.test(q)
          ? "sutd"
          : /cto|co-?founder/.test(q)
            ? "mocha"
            : undefined),
    };
  if (
    /\b(education|diploma|degree|university|polytechnic|qualifications|schooling|coursework|academic|studied|studying)\b/.test(
      q,
    ) &&
    !project
  )
    return {
      block: "Education",
      spotlight: /diploma|polytechnic/.test(q) ? "poly" : "sutd",
    };
  if (
    !employer &&
    !project &&
    /\b(skills?|competencies|technologies|toolkit|tech stack|technical strengths)\b/.test(
      q,
    ) &&
    !/github|repositor|repo |project/.test(q)
  )
    return {
      block: "Skills",
      spotlight: /devops|mlops|aws|infrastructure|cloud/.test(q)
        ? "devops"
        : /generative|llm|agents?/.test(q)
          ? "llms"
          : /design/.test(q)
            ? "design"
            : /web|frontend/.test(q)
              ? "web"
              : /data/.test(q)
                ? "data"
                : /machine learning|ai/.test(q)
                  ? "ml"
                  : "languages",
    };
  if (/\b(compare|versus|vs|difference)\b/.test(q)) return;
  if (
    project ||
    /\b(resume projects|résumé projects|project breakdowns?|project walkthroughs?)\b/.test(
      q,
    )
  )
    return { block: "CaseStudy", spotlight: project };
  if (employer || /\b(roles?|employment|work history|job history)\b/.test(q))
    return { block: "Career", spotlight: employer };
  if (
    /\b(project archive|live demos?|github pages|readmes|older projects|all projects|playable projects|project index)\b/.test(
      q,
    )
  )
    return { block: "Archive" };
}

export function storyAnswer(view: View, block: Block) {
  const focus = view.spotlight;
  switch (block) {
    case "Career":
      return jobs.find((job) => job.id === focus)?.story;
    case "CaseStudy":
      return (
        cases.find((item) => item.id === focus) ??
        cases[view.project === 1 ? 1 : 0]
      ).story;
    case "Education":
      return focus === "poly"
        ? "Kah Shin completed a diploma in Applied AI & Analytics at Singapore Polytechnic in May 2023."
        : "Kah Shin studies Computer Science and Design at SUTD. He expects to graduate in 2029. He holds a diploma in Applied AI & Analytics.";
    case "Skills":
      return (
        skillAreas.find((area) => area.id === focus)?.summary ??
        "Kah Shin uses Python and PyTorch for machine learning. He builds web applications in TypeScript and runs cloud services on Amazon Web Services."
      );
    case "Leadership":
      return focus === "sutd"
        ? "Kah Shin is president of the SUTD AI Interest Group. He organises workshops and events with partner organisations."
        : focus === "dothi"
          ? cases[2].story
          : focus === "mocha"
            ? jobs[4].story
            : focus === "sundown"
              ? "Kah Shin studied how nursing home staff work. He wrote the product requirements for the five people on the Sundown team."
              : "Kah Shin led eight people at MINDEF. He is president of the SUTD AI Interest Group.";
    case "Achievements": {
      const item = awards.find((a) => a.id === focus);
      return item
        ? item.story
        : "Sundown received a grant and five award nominations at SUTD. Kah Shin was first runner-up at HackSingapore 2024.";
    }
    case "Archive":
      return "Search Kah Shin's public repositories for browser extensions, programming experiments and demos.";
  }
}
