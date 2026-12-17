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
      "During his FWD internship, Kah Shin tested whether a pretrained transformer recognised sentiment in Thai feedback on Fi Chatbot.",
    detail:
      "He prepared chat transcripts and tested transfer learning with Hugging Face models. He looked for signs of frustration or satisfaction in insurance conversations. He did not publish an accuracy score.",
    basis: "Internship research journal and sentiment analysis plan",
  },
  {
    slug: "fwd-whatsapp",
    subject: "FWD internship",
    title: "Live support on WhatsApp",
    kind: "WhatsApp prototype",
    summary:
      "Kah Shin built a WhatsApp prototype of FWD's Fi Chatbot. It let a live support agent take over a conversation.",
    detail:
      "The web chat displayed choices in a row. Kah Shin tested how to present those choices in WhatsApp. He tested how to check agent availability. He also tested replies in both directions within one conversation.",
    basis: "Fi integration reports, phases one and two",
  },
  {
    slug: "fwd-voicebot",
    subject: "FWD internship",
    title: "VoiceBot recordings and transcripts",
    kind: "VoiceBot testing tool",
    summary:
      "Kah Shin built a web tool to test FWD's VoiceBot. The tool lets testers replay audio beside the transcript.",
    detail:
      "The browser's speech recognition returned only text. Kah Shin changed the tool to record speech before transcription. He added playback to the chat history so testers can check each transcript against the recording.",
    basis: "VoiceBot development journal and internship reflection",
  },
  {
    slug: "fwd-inference",
    subject: "FWD internship",
    title: "Packaging a model for AWS Lambda",
    kind: "Model deployment experiment",
    summary:
      "Kah Shin tested a Hugging Face sentiment model on his laptop. He then investigated how to package the model for AWS Lambda.",
    detail:
      "He ran one prediction in Python. He then worked on a Docker image and a CloudFormation template to reuse the model and its dependencies. His journal describes a prototype.",
    basis: "Model inference task plan and engineering journal",
  },
  {
    slug: "fwd-identity",
    subject: "FWD internship",
    title: "Electronic identity checks",
    kind: "Identity research",
    summary:
      "In January and February 2023, Kah Shin researched electronic identity verification at FWD. He studied computer vision and natural language processing.",
    detail:
      "He presented his findings on Know Your Customer checks to engineering leads. His résumé and LinkedIn profile give no accuracy figures or evidence of a production release.",
    basis: "LinkedIn role summary and résumé",
  },
  {
    slug: "fwd-contract",
    subject: "FWD engineering contract",
    title: "Intent recognition in customer messages",
    kind: "July to September 2023",
    summary:
      "Kah Shin returned to FWD as a full stack engineer. He added product recommendations and worked on intent recognition for the chatbot.",
    detail:
      "He fine-tuned an open source language model to distinguish clear requests from noisy or ambiguous messages. His earlier sentiment research examined how customers expressed satisfaction or frustration.",
    basis: "Contract work summary and résumé",
  },
  {
    slug: "sundown",
    subject: "Sundown",
    title: "Location updates for nursing staff",
    kind: "Design research and prototype",
    summary:
      "Kah Shin studied how nursing home staff tracked residents' movements. He designed Sundown to show where each resident had spent time.",
    detail:
      "A serverless service estimated positions using Bluetooth beacon signals. Kah Shin built a dashboard to plot those positions on a floor plan. In project tests, updates appeared less than three seconds after the signal. The team also proposed a way for nurses to save observations for later review.",
    basis: "Design presentation, dashboard requirements and résumé",
  },
  {
    slug: "mocha-docs",
    subject: "Mocha Docs",
    title: "Search across scans and digital files",
    kind: "Enterprise pilot",
    summary:
      "Kah Shin co-founded Mocha Docs and led engineering. He built a search service for scanned paperwork and digital files.",
    detail:
      "Optical character recognition extracted text from scans. Keyword search found exact phrases. FAISS found passages with similar meanings. GPT used those passages to answer questions. Kah Shin's résumé reports that the client acquired Mocha Docs after a three-month pilot.",
    basis: "Project outline and résumé",
  },
  {
    slug: "lychee",
    subject: "Lychee AI",
    title: "A Chrome assistant for the active tab",
    kind: "Published extension",
    summary:
      "Kah Shin first demonstrated Lychee AI to the SUTD AI Interest Group. The extension reads the active tab in Chrome's side panel.",
    detail:
      "Kah Shin added checkpoints so users can resume interrupted tasks. Lychee AI asks for permission before sensitive actions. The browser runs the tools on the device. The extension sends model requests directly to the provider the user selects.",
    basis: "Workshop introduction, résumé and public README",
    repo: "custom-agentic-browser-panel",
  },
  {
    slug: "dothi",
    subject: "DoThi AI",
    title: "Traffic estimates for proposed developments",
    kind: "Planning proposal",
    summary:
      "The DoThi AI team in Hanoi first considered ways to reroute drivers onto quieter roads. The team then investigated how planners can estimate the traffic impact of a development before approval.",
    detail:
      "Kah Shin led technical design for the SUTD and VinUniversity team. He helped design a simulation to compare development plans. He proposed a subscription for the service. The proposal gives no measured reduction in congestion.",
    basis: "Hanoi programme reflection and résumé",
  },
  {
    slug: "mindful-beans",
    subject: "Mindful Beans",
    title: "Filters for harmful posts",
    kind: "PolyHack 2023 prototype",
    summary:
      "The Mindful Beans team built a Chrome extension to filter harmful posts. A React dashboard let readers review their browsing habits.",
    detail:
      "The prototype analysed the topic and tone of posts. The team also explored ways to suggest kinder wording while someone drafted a reply.",
    basis: "Hackathon proof of concept and public README",
    repo: "PolyHack2023_DevBeans",
  },
  {
    slug: "truthstake",
    subject: "TruthStake",
    title: "How do readers judge an unsigned article?",
    kind: "Media literacy prototype",
    summary:
      "TruthStake hides the publisher's name. Readers use virtual credits to rate the credibility of a news story.",
    detail:
      "The team wanted to test how a publisher's reputation affects readers' ratings. Readers placed their predictions in a market and could review them after they saw the publisher's name.",
    basis: "Product requirements and public README",
    repo: "HackOMania-2026",
  },
  {
    slug: "git-gud",
    subject: "Git Gud",
    title: "Publishing a poster with a pull request",
    kind: "SUTD workshop",
    summary:
      "At the Git Gud workshop, participants practised version control by adding their own bounty posters to a shared gallery.",
    detail:
      "Each participant opened a pull request. After a merge, GitHub Actions rebuilt the gallery. Participants saw their posters on GitHub Pages.",
    basis: "Workshop notes and public README",
    repo: "SUTD-Git-Gud-2026-Workshop",
  },
  {
    slug: "melonspeak",
    subject: "MelonSpeak",
    title: "Offline speech for web pages",
    kind: "Browser extension",
    summary:
      "MelonSpeak reads web pages aloud on the reader's device. The reader downloads a voice model once.",
    detail:
      "Readers can select a passage or listen to the full article. They can change the speed or voice. The extension uses ONNX and WebAssembly to generate speech on the device, so the text and audio can stay there.",
    basis: "Technical writing outline and public README",
    repo: "melonspeak",
  },
  {
    slug: "layer",
    subject: "Layer",
    title: "Editable interfaces with Apple Pencil",
    kind: "iPad design tool",
    summary:
      "Designers draw interface elements in Layer with Apple Pencil. Layer generates SwiftUI code for the design.",
    detail:
      "A tall rectangle defines the phone frame. A crossed box marks an image. Lines represent body text. Designers can edit each element before they open the generated code.",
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
