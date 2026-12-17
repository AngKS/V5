// Public, manually edited copy only. These records ship to browsers as well as agents.
export const knowledgeDate = "2026-12-18";
export const knowledgeAttribution =
  "Kah Shin Ang’s account of his work, edited from project and research notes. Outcomes are self-reported.";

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
    title: "Reading sentiment in Thai",
    kind: "NLP research",
    summary:
      "During his FWD internship, Kah Shin investigated whether a pretrained transformer could recognise sentiment in Thai feedback on Fi Chatbot.",
    detail:
      "He prepared conversation data for analysis and tried transfer learning with Hugging Face models. The question was whether a general language model could pick up the way people expressed frustration or satisfaction in an insurance chat. The experiments have no published accuracy score.",
    basis: "Internship research journal and sentiment analysis plan",
  },
  {
    slug: "fwd-whatsapp",
    subject: "FWD internship",
    title: "From Fi to a human agent",
    kind: "WhatsApp prototype",
    summary:
      "Kah Shin prototyped a WhatsApp version of FWD’s Fi Chatbot that could pass a conversation to a live support agent.",
    detail:
      "A web chat can display a row of choices that a messaging app may render differently. He explored how to present those choices on WhatsApp, check agent availability and relay replies in both directions so the customer could stay in one conversation.",
    basis: "Fi integration reports, phases one and two",
  },
  {
    slug: "fwd-voicebot",
    subject: "FWD internship",
    title: "Testing a voice conversation",
    kind: "VoiceBot testing tool",
    summary:
      "Kah Shin built a web interface for testing FWD’s VoiceBot. A tester could speak, inspect the transcription and replay the audio alongside the conversation.",
    detail:
      "The browser’s speech recognition returned text, but the team also needed the recording. He switched to capturing audio for transcription and added playback to the chat history. That gave testers a way to compare what someone said with what the bot heard.",
    basis: "VoiceBot development journal and internship reflection",
  },
  {
    slug: "fwd-inference",
    subject: "FWD internship",
    title: "Taking inference beyond a laptop",
    kind: "MLOps experiment",
    summary:
      "Kah Shin tested a Hugging Face sentiment model locally and explored how to package inference for AWS Lambda.",
    detail:
      "He started with a single prediction in Python, then worked on a Docker image and a CloudFormation template. The aim was to make the model and its dependencies reproducible for the next experiment. His notes document a prototype.",
    basis: "Model inference task plan and engineering journal",
  },
  {
    slug: "fwd-identity",
    subject: "FWD internship",
    title: "Researching identity checks",
    kind: "e-KYC research",
    summary:
      "In January and February 2023, Kah Shin researched how computer vision and natural language processing could support electronic identity verification at FWD.",
    detail:
      "The research covered electronic Know Your Customer (e-KYC) checks. He presented his computer vision and NLP findings to engineering leaders. The public record gives no verification accuracy or production rollout for this work.",
    basis: "LinkedIn role summary and résumé",
  },
  {
    slug: "fwd-contract",
    subject: "FWD engineering contract",
    title: "Recognising a customer’s intent",
    kind: "July – September 2023",
    summary:
      "Kah Shin returned to FWD after his internship as a full-stack engineer. He shipped product recommendations and worked on intent recognition for the chatbot.",
    detail:
      "The model work focused on telling a recognisable request from a noisy or unclear message. He fine-tuned an open-source language model for that task. Sentiment analysis during the earlier internship asked a different question about how the customer felt.",
    basis: "Contract work summary and résumé",
  },
  {
    slug: "sundown",
    subject: "Sundown",
    title: "What happened before a nurse arrived?",
    kind: "Design research and prototype",
    summary:
      "For Sundown, Kah Shin studied how nursing-home staff tracked residents’ movements. He wanted to help staff see where someone had spent time at a glance.",
    detail:
      "He built a floor-plan dashboard and a serverless pipeline that turned Bluetooth beacon signals into estimated positions. The team measured under three seconds from signal to screen in project tests. The design notes also proposed letting nurses bookmark observations for later review.",
    basis: "Design presentation, dashboard requirements and résumé",
  },
  {
    slug: "mocha-docs",
    subject: "Mocha Docs",
    title: "Finding a passage in a scan",
    kind: "Enterprise pilot",
    summary:
      "As co-founder and CTO of Mocha Docs, Kah Shin built a way to search scanned paperwork and digital files together.",
    detail:
      "OCR made the scans searchable. Keyword search could find an exact phrase, while vector search with FAISS could retrieve a passage written in different words. GPT used the retrieved text to answer questions. His résumé reports that the enterprise client acquired the platform after a three-month pilot.",
    basis: "Project outline and résumé",
  },
  {
    slug: "lychee",
    subject: "Lychee AI",
    title: "From club demo to browser agent",
    kind: "Published extension",
    summary:
      "Kah Shin’s first demo for the SUTD AI Interest Group grew into Lychee AI, an assistant that works alongside the current Chrome tab.",
    detail:
      "He built a runtime that can resume interrupted work and ask for approval before taking sensitive actions. The extension talks directly to the selected model provider. Running the browser tools locally still allows a provider to receive model requests.",
    basis: "Workshop introduction, résumé and public README",
    repo: "custom-agentic-browser-panel",
  },
  {
    slug: "dothi",
    subject: "DoThi AI",
    title: "Moving upstream of a traffic jam",
    kind: "Planning proposal",
    summary:
      "In Hanoi, the DoThi AI team first considered rerouting drivers onto quieter roads. They shifted the question to how a new development might affect traffic before approval.",
    detail:
      "As CTO on the SUTD and VinUniversity team, Kah Shin helped design a planning simulation concept and pitched a subscription model. The proposal describes how planners could compare development scenarios. It provides no measured reduction in congestion.",
    basis: "Hanoi programme reflection and résumé",
  },
  {
    slug: "mindful-beans",
    subject: "Mindful Beans",
    title: "A pause before posting",
    kind: "PolyHack 2023 prototype",
    summary:
      "The Mindful Beans team paired a Chrome extension with a React dashboard to help people filter harmful social content and review browsing habits.",
    detail:
      "The proof of concept looked at both sides of a conversation. It analysed the topic and tone of posts a reader encountered and explored suggesting kinder phrasing as someone composed a reply.",
    basis: "Hackathon proof of concept and public README",
    repo: "PolyHack2023_DevBeans",
  },
  {
    slug: "truthstake",
    subject: "TruthStake",
    title: "Would you trust an unsigned headline?",
    kind: "Media literacy prototype",
    summary:
      "TruthStake hides the publisher of a news story and asks readers to judge its credibility with virtual credits.",
    detail:
      "Removing the masthead makes it harder to rely on the reputation of the outlet. The team used a prediction market to turn that judgement into a decision readers could revisit after the reveal.",
    basis: "Product requirements and public README",
    repo: "HackOMania-2026",
  },
  {
    slug: "git-gud",
    subject: "Git Gud",
    title: "A pull request you can see",
    kind: "SUTD workshop",
    summary:
      "At Git Gud, participants practised version control by submitting their own bounty poster to a shared gallery.",
    detail:
      "Each participant opened a real pull request. Once merged, GitHub Actions rebuilt the gallery on GitHub Pages. Seeing a poster appear connected the commands students typed with the published result.",
    basis: "Workshop notes and public README",
    repo: "SUTD-Git-Gud-2026-Workshop",
  },
  {
    slug: "melonspeak",
    subject: "MelonSpeak",
    title: "Reading a page aloud offline",
    kind: "Browser extension",
    summary:
      "MelonSpeak runs neural text-to-speech on the reader’s device after a one-time voice model download.",
    detail:
      "The extension can extract the article or read a selection. Inference runs locally with ONNX and WebAssembly, so the text and generated audio can stay on the device while the reader changes speed or voice.",
    basis: "Technical writing outline and public README",
    repo: "melonspeak",
  },
  {
    slug: "layer",
    subject: "Layer",
    title: "Sketching an editable screen",
    kind: "iPad design tool",
    summary:
      "Layer turns Apple Pencil gestures into editable interface elements and generates SwiftUI code for the result.",
    detail:
      "A tall rectangle establishes the phone frame. Inside it, a crossed box becomes an image and a set of lines becomes body text. A designer can revise those elements before opening the generated source.",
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
