// Public, manually edited copy only. These records ship to browsers as well as agents.
export const knowledgeDate = "2026-12-18";
export const knowledgeAttribution =
  "Kah Shin Ang described this work in his research and project notes. He reported the results.";

type FieldNote = {
  slug: string;
  subject: string;
  title: string;
  kind: string;
  summary: string;
  detail: string;
  basis: string;
  repo?: string;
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
    subject: "FWD internship",
    title: "Live support on WhatsApp",
    kind: "WhatsApp prototype",
    summary:
      "Kah Shin built a WhatsApp prototype of FWD's Fi Chatbot so a live support agent could pick up the conversation where the bot left off.",
    detail:
      "On the web, Fi displayed a row of choices. How would those choices work in WhatsApp? He tested different ways to present them, check whether an agent was available and keep replies in the same conversation.",
    basis: "Fi integration reports, phases one and two",
  },
  {
    slug: "fwd-voicebot",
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
    slug: "lychee",
    subject: "Lychee AI",
    title: "A Chrome assistant for the active tab",
    kind: "Published extension",
    summary:
      "Kah Shin first demonstrated Lychee AI to the SUTD AI Interest Group. It runs in Chrome's side panel so you can ask questions about the page you're reading.",
    detail:
      "If a task gets interrupted, Lychee AI saves your place with checkpoints. It runs tools on your device, asks before sensitive actions and sends model requests directly to the provider you choose.",
    basis: "Workshop introduction, résumé and public README",
    repo: "custom-agentic-browser-panel",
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
    subject: "Git Gud",
    title: "Publishing a poster with a pull request",
    kind: "SUTD workshop",
    summary:
      "At the Git Gud workshop, participants learnt version control by publishing their own bounty posters in a shared gallery.",
    detail:
      "Each poster started as a pull request. Once it merged, GitHub Actions rebuilt the gallery and participants could see their work on GitHub Pages.",
    basis: "Workshop notes and public README",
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

const notesById = new Map(
  fieldNotes.map((note) => ["note." + note.slug, note]),
);
export function noteById(id: string) {
  return notesById.get(id);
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
