import {
  browserTrial,
  gpuTrial,
  routingTrial,
  storageTrial,
  startupTrial,
  traffic,
} from "./lychee-benchmarks";
import { profile } from "./profile";

// Public, manually edited copy only. These records ship to browsers as well as agents.
export const knowledgeDate = "2026-12-18";
export const knowledgeAttribution =
  "Kah Shin Ang described this work in his research and project notes. He reported the results.";

export const fieldPanels = ["Benchmarks", "Implementation", "Lessons"] as const;
export type FieldPanel = (typeof fieldPanels)[number];

type FieldNote = {
  panel?: FieldPanel;
  slug: string;
  subject: string;
  title: string;
  kind: string;
  summary: string;
  detail: string;
  basis: string;
  // Only personal repositories are in the Playground's preview catalogue.
  repo?: string;
  sutdRepo?: string;
};

export const fieldNotes: readonly FieldNote[] = [
  {
    slug: "fwd-sentiment",
    subject: "FWD internship",
    title: "Sentiment in Thai chatbot feedback",
    kind: "Language research",
    summary:
      "During his FWD internship, Kah Shin tested whether a pretrained transformer could recognise sentiment in Thai feedback on Fi Chatbot.",
    detail:
      "He prepared transcripts of insurance conversations and tried transfer learning with Hugging Face models. He wanted to see how well they picked up the ways customers expressed frustration or satisfaction. He didn't publish an accuracy score.",
    basis: "Internship research journal and sentiment analysis plan",
  },
  {
    slug: "fwd-whatsapp",
    panel: "Implementation",
    subject: "FWD internship",
    title: "Live support on WhatsApp",
    kind: "WhatsApp prototype",
    summary:
      "Kah Shin built a WhatsApp prototype of FWD's Fi Chatbot so a live support agent could pick up the conversation where the bot left off.",
    detail:
      "He adapted Dialogflow's list of common questions for WhatsApp. When someone asked for a person, the prototype checked agent availability and used a LiveChat webhook to bring replies back into the same conversation.",
    basis: "Fi integration reports, phases one and two",
  },
  {
    slug: "fwd-voicebot",
    panel: "Implementation",
    subject: "FWD internship",
    title: "VoiceBot recordings and transcripts",
    kind: "VoiceBot testing tool",
    summary:
      "Kah Shin built a web tool so FWD's VoiceBot testers could replay a recording alongside its transcript and check exactly where the two differed.",
    detail:
      "The browser's speech recognition gave testers the words, but they also needed the audio. He changed the tool to record speech before transcription and added playback to the chat history.",
    basis: "VoiceBot development journal and internship reflection",
  },
  {
    slug: "fwd-inference",
    panel: "Implementation",
    subject: "FWD internship",
    title: "Packaging a model for AWS Lambda",
    kind: "Model deployment experiment",
    summary:
      "After testing a Hugging Face sentiment model on his laptop, Kah Shin explored how to package it for AWS Lambda.",
    detail:
      "He started with a single prediction in Python, then worked on a Docker image and a CloudFormation template so he could reuse the same setup for the next experiment. His journal describes a prototype.",
    basis: "Model inference task plan and engineering journal",
  },
  {
    slug: "fwd-identity",
    subject: "FWD internship",
    title: "Electronic identity checks",
    kind: "Identity research",
    summary:
      "In January and February 2023, Kah Shin explored how computer vision and natural language processing could help FWD with electronic identity verification.",
    detail:
      "He presented his research on Know Your Customer checks to engineering leads. His résumé and LinkedIn profile document the research, with no reported accuracy figures or production release.",
    basis: "LinkedIn role summary and résumé",
  },
  {
    slug: "fwd-contract",
    subject: "FWD engineering contract",
    title: "Intent recognition in customer messages",
    kind: "July to September 2023",
    summary:
      "Kah Shin returned to FWD as a full stack engineer to work on product recommendations and intent recognition for the chatbot.",
    detail:
      "His internship research asked how customers felt about a conversation. This time, he wanted to understand what they were asking for. He fine-tuned an open source language model to distinguish clear requests from noisy or ambiguous messages.",
    basis: "Contract work summary and résumé",
  },
  {
    slug: "service-forms",
    panel: "Implementation",
    subject: "National Service",
    title: "One dashboard for several forms",
    kind: "Full stack development",
    summary:
      "Kah Shin built a Vue dashboard and its backend so teams could review responses across forms. Previously, each form owner had to export and share their own results.",
    detail:
      "He used webhooks to collect submissions as they arrived. He kept forms and responses as separate records in DynamoDB, so a new response didn't require rewriting a whole team's record.",
    basis: "Development history and data model review",
  },
  {
    slug: "service-cloud",
    panel: "Implementation",
    subject: "National Service",
    title: "Which jobs suit AWS Lambda?",
    kind: "Cloud engineering",
    summary:
      "Kah Shin led a gradual move to serverless computing. His team looked at how each application handled requests before deciding what to move.",
    detail:
      "For one chatbot, the team used a webhook to trigger a Lambda function whenever a message arrived. That removed the need for a process that kept checking for messages. Kah Shin also wrote CloudFormation templates to keep development, staging and production separate.",
    basis: "Migration review and release history",
  },
  {
    slug: "service-vision",
    panel: "Implementation",
    subject: "National Service",
    title: "Choosing a photo segmentation model",
    kind: "Computer vision",
    summary:
      "Kah Shin compared MediaPipe, SegFormer and Segment Anything for separating a person from a photo background. He chose MediaPipe because processing time and compute cost mattered for every image.",
    detail:
      "The team put image jobs in a queue so the app could respond before the photo was ready. Packaging the model and its native libraries in a container let AWS Lambda process each job in the background.",
    basis: "Model evaluation and implementation review",
  },
  {
    slug: "service-pdf",
    panel: "Implementation",
    subject: "National Service",
    title: "Filling an existing PDF",
    kind: "Document automation",
    summary:
      "Kah Shin reused a PDF export routine to fill a standard form. The original document already had the right layout, so there was no need to recreate it in HTML.",
    detail:
      "The server loaded the blank template with pdf-lib and drew each value at a measured position. Whenever the template changed, each field's position needed a fresh check.",
    basis: "PDF implementation review",
  },
  {
    slug: "ndp-robotics",
    panel: "Implementation",
    subject: "National Service",
    title: "Robotics for National Day Parade packs",
    kind: "Packing automation",
    summary:
      "Kah Shin led the robotics work on the National Day Parade packing lines in 2024 and 2025. One part of the job was deciding when the robot should stop and wait for a person.",
    detail:
      "He programmed an Epson arm to pick items from a grid, one position at a time. After the last pick, it paused so an operator could refill the tray before the next cycle.",
    basis: "Robotics project record and 2025 controller program",
  },
  {
    slug: "lychee",
    subject: "Lychee AI",
    title: "A Chrome assistant for the active tab",
    kind: "Published extension",
    summary:
      "Kah Shin started Lychee AI as a prototype for a planned SUTD AI workshop. He turned it into a Chrome extension that can answer questions about the page you're reading.",
    detail:
      "If a task gets interrupted, Lychee AI saves your place with checkpoints. It runs tools on your device, asks before sensitive actions and sends model requests directly to the provider you choose.",
    basis: "Workshop design, résumé and public README",
    repo: "custom-agentic-browser-panel",
  },
  {
    slug: "lychee-decisions",
    panel: "Benchmarks",
    subject: "Lychee AI",
    title: "Do faster decisions finish a task sooner?",
    kind: "Browser benchmark",
    summary: `Kah Shin tested how well Lychee AI could choose the next action in a browser. He scored ${browserTrial.total} steps. The on-device model gave ${browserTrial.selected} steps a confidence score of at least ${browserTrial.threshold} and got ${browserTrial.correct} of those right. Its median decision time after warmup was ${browserTrial.warmMedianMs} milliseconds.`,
    detail: `He also timed whole tasks. In a separate test with Gemma, the model made no wrong moves in ${browserTrial.gemmaSteps} steps, yet the median task took ${browserTrial.taskDeltaSeconds} seconds longer. Measuring individual actions alone would have missed that delay.`,
    basis: "Browser action evaluation and timed task trials",
  },
  {
    slug: "lychee-webgpu",
    panel: "Benchmarks",
    subject: "Lychee AI",
    title: "When eight bits took longer",
    kind: "WebGPU experiment",
    summary: `Kah Shin tested two versions of an earlier browser model with ONNX Runtime Web. Both picked the right page element in ${gpuTrial.correct} of ${gpuTrial.total} cases. The fused 16-bit version took a median of ${gpuTrial.fp16Ms} milliseconds per decision. The 8-bit version took ${gpuTrial.int8Ms} milliseconds.`,
    detail:
      "On longer pages, an intermediate calculation in the 8-bit version still used 32-bit values and exceeded the GPU's buffer limit. The model file size alone couldn't predict how much memory a page would need.",
    basis: "WebGPU timing and page length tests",
  },
  {
    slug: "lychee-routing",
    panel: "Benchmarks",
    subject: "Lychee AI",
    title: "Getting the model to call the right tool",
    kind: "Prompt routing experiment",
    summary: `Kah Shin tested Gemma on ${routingTrial.total} browser scenarios. Gemma got ${routingTrial.original} right with the original instructions. Specifying which tools to try first raised that to ${routingTrial.ordered}.`,
    detail: `When asked for a document, the model sometimes wrote markup in chat. Kah Shin explained that only a call to CreateArtifact could create one. Gemma then passed all ${routingTrial.explicit} scenarios in that test set.`,
    basis: "Gemma browser evaluation with three prompt versions",
  },
  {
    slug: "lychee-storage",
    panel: "Benchmarks",
    subject: "Lychee AI",
    title: "Why a chat kept rewriting the same data",
    kind: "IndexedDB performance",
    summary: `Kah Shin measured IndexedDB traffic during a ${storageTrial.turns}-turn chat. Splitting the task instructions from the changing progress record cut writes from ${traffic(storageTrial.writes[0])} per second to ${traffic(storageTrial.writes[1])} per second in that test.`,
    detail: `The instructions only needed saving once. With a separate record for progress, each update could save just the part that changed. Reads also fell from ${traffic(storageTrial.reads[0])} per second to ${traffic(storageTrial.reads[1])} per second.`,
    basis: "IndexedDB traffic measurements for a 23-turn chat",
  },
  {
    slug: "lychee-startup",
    panel: "Benchmarks",
    subject: "Lychee AI",
    title: "What loads when the panel opens?",
    kind: "Extension performance",
    summary:
      "Kah Shin traced the JavaScript that Chrome loaded when the side panel opened. Counting every imported module revealed costs that the entry file alone didn't show.",
    detail: `He deferred the maths renderer, HTML parser and Model Context Protocol client until a task needed them. In that audit, the panel's startup JavaScript fell from ${startupTrial.beforeKB.toLocaleString("en-GB")} KB to ${startupTrial.afterKB.toLocaleString("en-GB")} KB.`,
    basis: "Side panel bundle analysis and source maps",
  },
  {
    slug: "lychee-background",
    panel: "Implementation",
    subject: "Lychee AI",
    title: "Keeping long tasks alive in Chrome",
    kind: "Manifest V3 experiment",
    summary:
      "Kah Shin tested what happened when a Chrome extension's service worker waited for a long request. A 45-second request finished. Chrome stopped the worker during a six-minute request.",
    detail:
      "He moved the longer work to an offscreen document, a hidden page that can keep working when the side panel closes. This kept those tasks independent of the service worker's lifetime.",
    basis: "Service worker timing tests and extension design notes",
  },
  {
    slug: "snap-and-solve",
    panel: "Lessons",
    subject: "SUTD AI",
    title: "Pinch controls in Snap & Solve",
    kind: "Computer vision demo",
    summary:
      "Kah Shin built Snap & Solve, a two-player puzzle that uses a webcam. Players pinch to pick up a tile and open their fingers to let go. Small changes in finger position could make a tile drop too early.",
    detail:
      "He used MediaPipe to track the hands and set different thresholds for grabbing and releasing a tile. A 100-millisecond hold filtered out momentary changes. He reused those rules in a Python workshop.",
    basis: "Game implementation and gesture tuning notes",
    sutdRepo: "Snap-Solve-NAISC-2026",
  },
  {
    slug: "vision-workshop",
    panel: "Lessons",
    subject: "SUTD AI",
    title: "Testing a computer vision workshop",
    kind: "Python teaching materials",
    summary:
      "Kah Shin turned the gesture controls in Snap & Solve into 11 Python exercises. Students started with hand tracking and worked up to dragging a tile on their own webcam feed.",
    detail:
      "He checked the answer key by applying it to a fresh copy of the starter project. All 23 automated tests passed. Camera lag and gesture recognition in different lighting still needed hands-on checks.",
    basis: "Workshop starter, answer key and test report",
    sutdRepo: "Computer-Vision-Workshop",
  },
  {
    slug: "deep-learning-workshop",
    panel: "Lessons",
    subject: "SUTD AI",
    title: "Which model checkpoint should you keep?",
    kind: "Deep learning workshop",
    summary:
      "Kah Shin prepared a PyTorch workshop on classifying CIFAR-10 images. In a rehearsal, the dense model reached its highest validation accuracy in epoch five. The notebook saved epoch three.",
    detail:
      "The notebook selected the lowest validation loss, which accounts for how confident the model was. Students could then reload the saved model and check that its predictions matched. Shorter training options kept the exercise practical on free Colab hardware.",
    basis: "Training notebooks, instructor rehearsal and export checks",
    sutdRepo: "Deep-Learning-Workshop",
  },
  {
    slug: "mcp-workshop",
    panel: "Lessons",
    subject: "SUTD AI",
    title: "What makes an agent choose a tool?",
    kind: "Model Context Protocol workshop",
    summary:
      "In the SUTD AI workshop on the Model Context Protocol, students could change the description of a Python tool and see whether the model chose it for the same request.",
    detail:
      "The starter already handled file operations. That left students free to inspect the tool name, description and input schema the model received. Kah Shin also designed a shared board where an agent could propose edits for a person to review.",
    basis: "Workshop exercises and collaborative board design",
  },
  {
    slug: "agents-workshop",
    panel: "Implementation",
    subject: "SUTD AI",
    title: "Five agents on a shared canvas",
    kind: "AI agents workshop",
    summary:
      "Kah Shin helped build a workshop where students connected a crew of five AI agents to a shared canvas. Each crew had one name. When someone mentioned it, one specialist replied.",
    detail:
      "The agents connected to the board from each laptop. Students didn't need to host a public server on workshop Wi-Fi. A Playwright test used two browsers and a simulated crew to check that a mention reached the crew and its reply appeared on the board.",
    basis: "Workshop implementation and browser test",
    sutdRepo: "AI-Agents-Workshop",
  },
  {
    slug: "builders-lodge",
    panel: "Lessons",
    subject: "SUTD AI",
    title: "How students tested each other's projects",
    kind: "Builder's Lodge",
    summary:
      "As president of the SUTD AI Interest Group, Kah Shin led the Sandbox track at Builder's Lodge. Each team set its own milestones and worked towards a demo.",
    detail:
      "The programme set aside a session for teams to swap projects and test each other's work. Teams could act on the feedback before the final bug hunt. Reviewing each demo against the team's own milestones gave students credit for what they had learnt.",
    basis: "Programme plan and teaching reflections",
  },
  {
    slug: "webmcp",
    panel: "Implementation",
    subject: "SUTD AI",
    title: "Checking permissions when an agent acts",
    kind: "WebMCP browser tests",
    summary:
      "On the SUTD AI project platform, an agent could discover a tool while a member had permission to use it. What if the member's role changed before the agent acted?",
    detail:
      "The team checked permissions again on each call. In Chromium with experimental support enabled, the team also verified that the page could register a WebMCP tool, call it and remove it again.",
    basis: "Agent tool design and browser verification notes",
  },
  {
    slug: "project-publishing",
    panel: "Implementation",
    subject: "SUTD AI",
    title: "Publishing only the version reviewers saw",
    kind: "Student project platform",
    summary:
      "The SUTD AI project gallery had a practical problem. A student could keep editing a project while someone else reviewed it. Which version should visitors see?",
    detail:
      "The team kept separate copies of the draft, the submission and the published page. A version check stopped an older browser tab from approving a newer submission. Students could keep working while the public page stayed as reviewed.",
    basis: "Publishing design and gallery verification notes",
  },
  {
    slug: "pose-controls",
    panel: "Implementation",
    subject: "SUTD AI",
    title: "Keeping webcam input local",
    kind: "Pose tracking prototype",
    summary:
      "In a two-player game prototype, the SUTD AI team kept webcam frames and body landmarks on each player's device. Only game commands and match state needed to travel over the network.",
    detail:
      "A browser worker used MediaPipe to translate body movements into the same commands as keyboard and touch controls. That let the team test the game rules separately from the camera's ability to recognise a gesture.",
    basis: "Prototype design and input tests",
  },
  {
    slug: "sundown",
    subject: "Sundown",
    title: "Location updates for nursing staff",
    kind: "Design research and prototype",
    summary:
      "On a visit to a nursing home, Kah Shin studied how staff kept track of residents. That visit helped shape Sundown, a floor plan that shows where residents have spent time.",
    detail:
      "A serverless service estimated each location using signals from Bluetooth beacons. In project tests, Kah Shin's dashboard showed the position on the map less than three seconds after the signal. The team also proposed a way for nurses to save observations for later review.",
    basis: "Design presentation, dashboard requirements and résumé",
  },
  {
    slug: "mocha-docs",
    subject: "Mocha Docs",
    title: "Search across scans and digital files",
    kind: "Enterprise pilot",
    summary:
      "Kah Shin co-founded Mocha Docs so employees could search scanned paperwork and digital files together, even if they couldn't remember the exact wording.",
    detail:
      "He led engineering and used optical character recognition to extract text from scans. Keyword search found exact phrases, while FAISS found passages with similar meanings. GPT used both sets of results to answer questions. His résumé reports that the client acquired Mocha Docs after a three-month pilot.",
    basis: "Project outline and résumé",
  },
  {
    slug: "dothi",
    subject: "DoThi AI",
    title: "Traffic estimates for proposed developments",
    kind: "Planning proposal",
    summary:
      "In Hanoi, the DoThi AI team started with an idea for rerouting drivers onto quieter roads. Then they asked what planners could learn about traffic before approving a new development.",
    detail:
      "Kah Shin led technical design for the SUTD and VinUniversity team. He helped design a simulation to compare plans and proposed a subscription for the service. The proposal reports no measured reduction in congestion.",
    basis: "Hanoi programme reflection and résumé",
  },
  {
    slug: "mindful-beans",
    subject: "Mindful Beans",
    title: "Filters for harmful posts",
    kind: "PolyHack 2023 prototype",
    summary:
      "At PolyHack 2023, the Mindful Beans team built a Chrome extension that used the topic and tone of a post to filter harmful content.",
    detail:
      "Readers could review their browsing habits in a React dashboard. The team also explored how the extension could suggest kinder wording as someone drafted a reply.",
    basis: "Hackathon proof of concept and public README",
    repo: "PolyHack2023_DevBeans",
  },
  {
    slug: "truthstake",
    subject: "TruthStake",
    title: "How do readers judge an unsigned article?",
    kind: "Media literacy prototype",
    summary:
      "TruthStake asks you to judge a news story before you know who published it. You use virtual credits to rate its credibility.",
    detail:
      "Once the publisher's name appears, you can look back at your prediction. The team designed the market to explore how much a publisher's reputation influences a reader's judgement.",
    basis: "Product requirements and public README",
    repo: "HackOMania-2026",
  },
  {
    slug: "git-gud",
    panel: "Implementation",
    subject: "Git Gud",
    title: "Publishing a poster with a pull request",
    kind: "SUTD workshop",
    summary:
      "At the Git Gud workshop, participants learnt version control by publishing their own bounty posters in a shared gallery.",
    detail:
      "Kah Shin gave each contributor a folder and displayed each poster in its own iframe. That kept one poster's CSS from changing the others. After each merge, GitHub Actions rebuilt the gallery on GitHub Pages.",
    basis: "Workshop notes and gallery build script",
    repo: "SUTD-Git-Gud-2026-Workshop",
  },
  {
    slug: "melonspeak",
    subject: "MelonSpeak",
    title: "Offline speech for web pages",
    kind: "Browser extension",
    summary:
      "MelonSpeak reads a passage or a whole article aloud on your device. You only need to download the voice model once.",
    detail:
      "You can change the voice and speed as you listen. The extension generates speech locally with ONNX and WebAssembly, so both the text and the audio can stay on your device.",
    basis: "Technical writing outline and public README",
    repo: "melonspeak",
  },
  {
    slug: "layer",
    subject: "Layer",
    title: "Editable interfaces with Apple Pencil",
    kind: "iPad design tool",
    summary:
      "With Layer, you can sketch a phone interface on an iPad with Apple Pencil, edit the individual elements and export the design as SwiftUI code.",
    detail:
      "Draw a tall rectangle for the phone, a crossed box for an image and a few lines for body text. Each mark becomes an element you can change before you open the code.",
    basis: "Technical writing outline and public README",
    repo: "Layer",
  },
];

export function noteRepository(note: FieldNote) {
  if (note.sutdRepo)
    return "https://github.com/SUTD-AI-Interest-Group/" + note.sutdRepo;
  if (note.repo) return profile.github + "/" + note.repo;
}

const notesById = new Map(
  fieldNotes.map((note) => ["note." + note.slug, note]),
);
export function noteById(id: string) {
  return notesById.get(id);
}

// The Field notes overview pairs two experiments with opposite timing goals.
export function fieldLead(panel: FieldPanel, matches: string[] = []) {
  if (
    panel === "Benchmarks" &&
    matches[0] === "note.lychee-decisions" &&
    matches.includes("note.snap-and-solve")
  )
    return "When should software wait? Kah Shin timed whole browser tasks to see whether a faster decision saved time in Lychee AI. In Snap & Solve, he added a short delay so a shaky hand wouldn't pick up a puzzle tile by mistake.";
  return matches.map(noteById).find((n) => n?.panel === panel)?.summary;
}

// A company name alone cannot distinguish the internship from the later job.
// Use the same high-precision vocabulary for the browser and agent search.
export function fwdNoteSlugs(query: string): string[] {
  const q = query.toLowerCase();
  const fwd =
    /\b(fwd|intern(ship)?|fi chatbot|voice[ -]?bot|thai sentiment)\b/.test(q);
  if (fwd) {
    if (/after (?:his |the )?internship|returned to fwd/.test(q))
      return ["fwd-contract"];
    if (
      /\b(contract|post[ -]diploma|intent recognition|full[ -]stack engineer)\b/.test(
        q,
      )
    )
      return /\bintern(ship)?\b/.test(q)
        ? ["fwd-contract", "fwd-sentiment"]
        : ["fwd-contract"];
    if (
      /whats[ -]?app|hand[ -]?off|live (agent|chat|support)|human agent/.test(q)
    )
      return ["fwd-whatsapp"];
    if (/voice|audio|speech|transcri/.test(q)) return ["fwd-voicebot"];
    if (/kyc|identity|computer vision/.test(q)) return ["fwd-identity"];
    if (/lambda|aws|docker|inference|mlops|cloudformation/.test(q))
      return ["fwd-inference"];
    if (/thai|sentiment|transformers?|transfer learning/.test(q))
      return ["fwd-sentiment", "fwd-inference"];
    if (/research|stud(y|ied)|investigat/.test(q))
      return ["fwd-sentiment", "fwd-identity", "fwd-inference"];
    if (/intern(ship)?|fi chatbot/.test(q))
      return ["fwd-whatsapp", "fwd-sentiment", "fwd-voicebot"];
  }
  return [];
}

// A project can have several experiments. Use the same topic matches for
// the Playground and search_portfolio before ranking broader paraphrases.
export function focusedNoteSlugs(query: string): string[] {
  const q = query.toLowerCase();
  if (
    /\b(github|repos?|repositor(?:y|ies)|open source|readmes?|demos?|resume|cv(?! workshop))\b|résumé/.test(
      q,
    )
  )
    return [];
  if (
    /\b(fwd|intern(ship)?|fi chatbot|voice[ -]?bot|thai sentiment)\b/.test(q)
  ) {
    if (
      /\b(mindef|army|groundcrew|apple|mocha|sundown|dothi|lychee|mindful beans)\b/.test(
        q,
      )
    )
      return [];
    return fwdNoteSlugs(q);
  }
  if (/\b(lychee|lycheeai|webgpu|indexeddb|createartifact)\b/.test(q)) {
    if (/\b(mocha|sundown|dothi|mindef|melonspeak|layer)\b/.test(q)) return [];
    if (/\b(indexeddb|storage|database|writes?|i\/o)\b/.test(q))
      return ["lychee-storage"];
    if (
      /\b(startup|bundle|imports?|lazy[ -]?load\w*|initial load|panel size)\b/.test(
        q,
      )
    )
      return ["lychee-startup"];
    if (
      /\b(background tasks?|worker|offscreen|mv3|manifest v3|long tasks?)\b/.test(
        q,
      )
    )
      return ["lychee-background"];
    if (
      /\b(webgpu|onnx|fp16|q8|quantiz\w*|quantis\w*|8[ -]?bit|16[ -]?bit)\b/.test(
        q,
      )
    )
      return ["lychee-webgpu"];
    if (
      /\b(routing|prompts?|createartifact|tool (selection|choice)|choose a tool)\b/.test(
        q,
      )
    )
      return ["lychee-routing"];
    if (
      /\b(benchmark\w*|decisions?|decider|latency|on[ -]?device|confidence|accuracy|how fast|experiments?|performance|speed)\b/.test(
        q,
      )
    )
      return ["lychee-decisions", "lychee-webgpu"];
    if (/\b(origins?|prototype|started|workshop)\b/.test(q)) return ["lychee"];
    if (/\b(implementation|system diagram)\b/.test(q))
      return ["lychee-background"];
    if (/\b(field notes?|lessons?|learnings)\b/.test(q))
      return ["lychee-decisions", "lychee-background"];
  }
  if (
    /\b(ndp|national day parade|robotics|robotic arms?|packing line)\b/.test(q)
  )
    return ["ndp-robotics"];
  if (/\b(mindef|army|national service|saf|supply base)\b/.test(q)) {
    if (/\b(segmentation|mediapipe|photo\w*|images?|computer vision)\b/.test(q))
      return ["service-vision"];
    if (/\b(pdfs?|pdf-lib|template)\b/.test(q)) return ["service-pdf"];
    if (/\b(forms?|dashboard|dynamodb|submissions?|vue)\b/.test(q))
      return ["service-forms"];
    if (
      /\b(aws|cloud\w*|serverless|lambda|migration|releases?|infrastructure|chatbot)\b/.test(
        q,
      )
    )
      return ["service-cloud"];
    if (
      /\b(contribut\w*|implement\w*|buil[td]|learnt|learned|projects?|digitis\w*|digitiz\w*)\b/.test(
        q,
      )
    )
      return ["service-forms", "service-cloud", "ndp-robotics"];
  }
  if (/\bsnap\s*(?:and|&|\+)\s*solve\b/.test(q))
    return /\b(python|workshop|teach\w*)\b/.test(q)
      ? ["vision-workshop", "snap-and-solve"]
      : ["snap-and-solve", "vision-workshop"];
  if (/\b(webcam game|pose (tracking|controls))\b/.test(q))
    return ["pose-controls"];
  if (/\bbuilder['’]?s lodge\b/.test(q)) return ["builders-lodge"];
  if (/\b(sutd|workshops?|teaching)\b/.test(q)) {
    if (/\bwebmcp\b/.test(q)) return ["webmcp"];
    if (/\b(leadership|president|mentoring)\b/.test(q))
      return ["builders-lodge"];
    if (/\bgit gud\b/.test(q)) return ["git-gud"];
    if (/\b(mcp|model context protocol)\b/.test(q)) return ["mcp-workshop"];
    if (/\b(agents?|crewai|canvas)\b/.test(q)) return ["agents-workshop"];
    if (/\b(computer vision|hand tracking|gestures?|cv workshop)\b/.test(q))
      return ["vision-workshop"];
    if (/\b(deep learning|cifar[ -]?10|pytorch|checkpoints?)\b/.test(q))
      return ["deep-learning-workshop"];
    if (/\b(gallery|project platform|publishing)\b/.test(q))
      return ["project-publishing"];
    if (/\bsutd\b/.test(q) && /\b(workshops?|teaching|taught)\b/.test(q))
      return ["vision-workshop", "deep-learning-workshop", "agents-workshop"];
  }
  // Only offer a sampler for open requests. Leave questions with a specific
  // subject to the search index so "lessons from Sundown" stays on Sundown.
  const categories = [
    {
      pattern: /\bbenchmarks?(?: results)?\b/,
      slugs: ["lychee-decisions", "lychee-webgpu", "lychee-routing"],
    },
    {
      pattern:
        /\b((?:technical )?implementations?(?: diagrams?)?|system diagrams?)\b/,
      slugs: ["service-vision", "agents-workshop", "lychee-background"],
    },
    {
      pattern:
        /\b((?:workshop )?lessons?(?: learned| learnt)?|learnings|what did (?:he|you) learn)\b/,
      slugs: ["snap-and-solve", "deep-learning-workshop", "mcp-workshop"],
    },
  ];
  const notes = /\b(field notes?|engineering notes?)\b/;
  const requested = categories.filter(({ pattern }) => pattern.test(q));
  if (!requested.length && !notes.test(q)) return [];
  const subject = requested
    .reduce(
      (text, { pattern }) => text.replace(pattern, ""),
      q.replace(notes, ""),
    )
    .replace(
      /\b(?:show|me|can|you|his|your|kah shin's|the|a|any|some|new|latest|please|all|about|give|see|explore|compare|explain|chart|visuali[sz]e|and|in|from|with|on|especially|these|examples?|of)\b/g,
      "",
    );
  if (/[a-z0-9]/.test(subject)) return [];
  if (requested.length === 1) return requested[0].slugs;
  return (requested.length ? requested : categories).map(
    ({ slugs }) => slugs[0],
  );
}
