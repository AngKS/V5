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
    org: "Groundcrew.io",
    title: "Solutions Architect",
    period: "Oct 2026 – Present",
    type: "Remote contract",
    story:
      "At Groundcrew.io, Kah Shin designs AI-assisted onboarding and compliance systems for corporate services.",
    points: [
      "Designed self-service onboarding with identity checks and anti-money-laundering certification.",
      "Mapped how staff draft, approve and electronically sign client documents.",
    ],
    tools: "AI agents · Document automation · e-KYC",
  },
  {
    id: "apple",
    org: "Apple Retail",
    title: "Seasonal Sales Specialist",
    period: "Aug 2025 – Mar 2026",
    type: "Part-time",
    story:
      "Kah Shin advised customers on Apple products and services during a fixed-term retail role.",
    points: [
      "Helped customers choose products and services that worked together across the Apple ecosystem.",
    ],
    tools: "Customer experience · Retail technology",
  },
  {
    id: "mindef",
    org: "MINDEF / SAF",
    title: "Full-Stack Developer",
    period: "Nov 2023 – Jul 2025",
    type: "National Service · Supply Base North",
    story:
      "Kah Shin led an eight-person team at Supply Base North. The team digitised more than 60% of its paper documentation and workflows.",
    points: [
      "Led eight people in digitising more than 60% of paper documentation and workflows.",
      "Ran weekly sprint and system health reviews with base command.",
      "Took products from requirements through deployment and monthly maintenance.",
    ],
    tools: "AWS · Node.js · Vue · Terraform",
  },
  {
    id: "fwd",
    org: "FWD Group",
    title: "Full-Stack Software Engineer",
    period: "Jul – Sept 2023",
    type: "Full-time contract · Innovation",
    story:
      "At FWD, Kah Shin worked with product teams across Southeast Asia on recommendations and AI chatbot features.",
    points: [
      "Shipped product recommendations with regional product owners.",
      "Maintained a production chatbot handling thousands of customer questions daily.",
    ],
    tools: "AWS · Serverless · Node.js · Vue · NLP",
  },
  {
    id: "mocha",
    org: "Mocha Docs",
    title: "Co-founder & CTO",
    period: "2023",
    type: "Enterprise search",
    story:
      "Kah Shin co-founded Mocha Docs. An enterprise customer acquired it after a three-month pilot involving hundreds of employees.",
    points: [
      "Built a backend that extracted text from scans and digital documents.",
      "Combined keyword and vector search with GPT to answer questions over the results.",
      "The client acquired the platform after a three-month pilot.",
    ],
    tools: "OCR · FAISS · Hybrid retrieval · GPT",
  },
  {
    id: "intern",
    org: "FWD Group",
    title: "Full-Stack AI Engineering Intern",
    period: "Mar 2022 – Feb 2023",
    type: "Polytechnic Technology Programme",
    story:
      "During a year at FWD, Kah Shin connected the Fi Chatbot interface to AI services and presented research to engineering leaders.",
    points: [
      "Developed and shipped features on the Fi Chatbot platform.",
      "Researched applications of computer vision and natural language processing.",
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
      "Lychee AI runs in Chrome’s side panel. A person approves sensitive actions before the assistant acts on a page.",
    steps: [
      ["Read", "Collect page text, screenshots and documents."],
      [
        "Decide",
        "Select tools through the Vercel AI SDK and request approval.",
      ],
      ["Recover", "Resume interrupted work from local checkpoints."],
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
      "Sundown locates patients indoors using Bluetooth signals. The team measured under three seconds from signal to dashboard in project tests.",
    steps: [
      ["Observe", "Study the nursing home and map the staff’s needs."],
      ["Locate", "Estimate positions from beacon strength and trilateration."],
      [
        "Display",
        "Stream locations onto a floor plan using AWS and WebSockets.",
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
      "As CTO of a cross-cultural team in Hanoi, Kah Shin designed a tool to simulate the traffic impact of proposed developments.",
    steps: [
      [
        "Reframe",
        "Move from routing today’s traffic to planning future development.",
      ],
      ["Simulate", "Model the effect of a development before approval."],
      [
        "Pitch",
        "Propose a $30K software engagement to faculty and industry reviewers.",
      ],
    ],
    stack: "SUTD × VinUniversity · Scenario simulation · SaaS proposal",
  },
] as const;

export const awards = [
  {
    id: "grant",
    name: "SUTD Baby Shark Fund",
    result: "Micro-Innovation Grant",
    date: "Jul 2026",
    note: "Sundown · BSF2K",
  },
  {
    id: "showcase",
    name: "SUTD IDeA Showcase",
    result: "5 nominations",
    date: "Sundown",
    note: "Including the LKYCIC Design AI Award",
  },
  {
    id: "service",
    name: "Public Service Innovation Challenge",
    result: "Finalist",
    date: "Aug 2024",
    note: "",
  },
  {
    id: "hack",
    name: "HackSingapore",
    result: "1st runner-up",
    date: "Jun 2024",
    note: "",
  },
  {
    id: "polyhack",
    name: "HKU PolyHack",
    result: "Merit Award",
    date: "Jul 2023",
    note: "",
  },
] as const;

export const skillAreas = [
  {
    id: "languages",
    title: "Languages",
    summary:
      "Kah Shin writes Python, JavaScript, TypeScript, Swift and SQL, and uses HTML, CSS and Markdown.",
  },
  {
    id: "ml",
    title: "AI & Machine Learning",
    summary:
      "Kah Shin’s machine learning work spans computer vision, natural language processing and reinforcement learning with PyTorch, TensorFlow and Keras.",
  },
  {
    id: "llms",
    title: "Generative AI & LLMs",
    summary:
      "Kah Shin works with retrieval, fine-tuning and tool use. Lychee AI combines the Vercel AI SDK with the Model Context Protocol.",
  },
  {
    id: "data",
    title: "Data Engineering & Analytics",
    summary:
      "Kah Shin uses pandas and NumPy for analysis, Apache Spark for data processing and Tableau for visualisation.",
  },
  {
    id: "devops",
    title: "MLOps & DevOps",
    summary:
      "Kah Shin’s infrastructure toolkit includes AWS, Terraform, Docker and CI/CD. He used AWS and Terraform at MINDEF.",
  },
  {
    id: "web",
    title: "Web & App Development",
    summary:
      "Kah Shin builds interfaces with React, Vue and SwiftUI, and backends with Node.js and Express.",
  },
  {
    id: "design",
    title: "Design",
    summary:
      "Kah Shin’s design toolkit includes Figma, Adobe XD, Photoshop and Canva.",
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
        : "Kah Shin studies Computer Science & Design at SUTD, with graduation expected in 2029. He previously completed a diploma in Applied AI & Analytics.";
    case "Skills":
      return (
        skillAreas.find((area) => area.id === focus)?.summary ??
        "Kah Shin’s toolkit spans production AI, cloud infrastructure and product development, from Python and PyTorch to AWS and TypeScript."
      );
    case "Leadership":
      return focus === "sutd"
        ? "As president of SUTD’s AI Interest Group, Kah Shin leads workshops, events and partnerships."
        : focus === "dothi"
          ? cases[2].story
          : focus === "mocha"
            ? jobs[4].story
            : focus === "sundown"
              ? "Kah Shin researched nursing-home workflows and wrote the product requirements for Sundown’s five-person team."
              : "Kah Shin led eight people at MINDEF and serves as president of SUTD’s AI Interest Group.";
    case "Achievements": {
      const item = awards.find((a) => a.id === focus);
      return item
        ? [item.name, item.result, item.note, item.date]
            .filter(Boolean)
            .join(" · ")
        : "Sundown received a micro-innovation grant and five showcase nominations. Kah Shin also placed first runner-up at HackSingapore 2024.";
    }
    case "Archive":
      return "Explore Kah Shin’s public repositories, from early programming experiments to browser extensions and interactive demos.";
  }
}
