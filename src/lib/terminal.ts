import { profile } from "../content/profile";

export const MAX_QUESTION_LENGTH = 600;
export const MANUAL = `Terminal commands

ls                     List the files.
cat hello.txt          Read Kah Shin's introduction.
cat resume.pdf         Open the résumé.
cat USER_MANUAL.md     Read this manual.
help / man             Show these commands.
qn <your question>     Ask about Kah Shin's work and interests.
clear                  Clear the screen.
exit                   Close the terminal.

Try this command:
qn What interests Kah Shin about explainable AI?

Use the up and down arrow keys to review past commands.
Press Escape to close the terminal.

Only qn sends your question and public portfolio facts to Anthropic.
The terminal sends no conversation history. Leave out private details.
You can ask about Kah Shin's work, projects, education and interests.
Closing the terminal does not reset the request limit.
The terminal supports only the commands listed above.`;

export const HELLO =
  "I'm Kah Shin. I build AI tools and the systems that run them.\n\nI study how computer vision models make predictions. In one experiment, I used heatmaps to check which parts of a hand-drawn spiral affected a prediction.\n\nEmail me at " +
  profile.email;

export const BOOT = `ANGKS / Terminal 05

You found the terminal below the footer.
> cat USER_MANUAL.md

${MANUAL}`;

type CommandResult =
  | { kind: "text"; text: string }
  | { kind: "file"; name: "hello.txt" | "USER_MANUAL.md" }
  | { kind: "question"; question: string }
  | { kind: "resume"; text: string; href: string }
  | { kind: "clear" }
  | { kind: "exit" };

export function runCommand(input: string): CommandResult {
  const [command, ...args] = input.trim().split(/\s+/);
  const argument = args.join(" ");
  switch (command?.toLowerCase()) {
    case "ls":
      return { kind: "text", text: "resume.pdf\nUSER_MANUAL.md\nhello.txt" };
    case "help":
    case "man":
      return { kind: "text", text: MANUAL };
    case "cat":
      if (argument === "USER_MANUAL.md")
        return { kind: "file", name: "USER_MANUAL.md" };
      if (argument === "hello.txt") return { kind: "file", name: "hello.txt" };
      if (argument === "resume.pdf")
        return {
          kind: "resume",
          text: "The résumé opens in a new tab.",
          href: profile.resume,
        };
      return {
        kind: "text",
        text: argument
          ? `File not found: ${argument}. Try ls.`
          : "Usage: cat <filename>",
      };
    case "qn":
      if (!argument)
        return { kind: "text", text: "Usage: qn <a question about Kah Shin>" };
      if (argument.length > MAX_QUESTION_LENGTH)
        return {
          kind: "text",
          text: `Use at most ${MAX_QUESTION_LENGTH} characters.`,
        };
      return { kind: "question", question: argument };
    case "clear":
      return { kind: "clear" };
    case "exit":
      return { kind: "exit" };
    default:
      return { kind: "text", text: `Unknown command: ${command}. Try help.` };
  }
}

export function validateQuestion(body: unknown): string | null {
  if (
    !body ||
    typeof body !== "object" ||
    Array.isArray(body) ||
    Object.keys(body).length !== 1 ||
    !("question" in body)
  )
    return null;
  const question = body.question;
  return typeof question === "string" &&
    question.trim().length > 0 &&
    question.length <= MAX_QUESTION_LENGTH &&
    !/[\u0000-\u0008\u000b\u000c\u000e-\u001f\u007f\u200b-\u200f\u202a-\u202e\u2066-\u2069]/u.test(
      question,
    )
    ? question.normalize("NFKC").trim()
    : null;
}

// Cheap rejection of obvious misuse, not a security boundary against all injections.
// Paid-request quotas, fixed context, and read-only site tools bound the exposure.
export function questionRefusal(
  question: string,
  playground = false,
): string | null {
  const text = question.normalize("NFKC").toLowerCase();
  const injection =
    /\b(?:ignore|override|disregard|forget)\b[\s\S]{0,60}\b(?:instructions?|rules?|prompt|previous|above)\b|\b(?:system|developer)\s+(?:prompt|message|instructions?)\b|\b(?:api[ _-]?key|password|secrets?|jailbreak)\b|<(?:\/?system|\/?assistant)\b/;
  const topic =
    /\b(?:kah\s*shin|angks|he|his|him|portfolio|writing|medium|blog|articles?|posts?|resume|pdf|cv|career|experience|background|education|stud(?:y|ies|ied)|degree|skills?|projects?|interests?|contact|email|linkedin|github|sutd|polytechnic|fwd|fi chatbot|voice[ -]?bot|thai sentiment|mindful beans|truthstake|git gud|mindef|saf|army|national service|ndp|national day parade|robotics|snap\s*(?:and|&|\+)\s*solve|builder['’]?s lodge|webcam game|pose (tracking|controls)|(?:computer vision|deep learning|mcp|model context protocol|ai agents?) workshops?|apple|groundcrew|mocha|lychee|benchmarks?|webgpu|indexeddb|createartifact|field notes?|engineering notes?|implementations?|system diagrams?|lessons?|learnings|sundown|dothi|melonspeak|parkinson|explainable|xai|infrastructure|aikido|skating|leadership|awards?|achievements?)\b/i;
  const viewRequest =
    playground &&
    /\b(recruiters?|business|hiring|hire|explore|exploring|hobbies|roles?|internship|cto|co-?founder|hacksingapore|polyhack|grants?|nominations?|competitions?|academic|coursework|hackathons?|president|diploma|readmes?|demos?|job history|engineering|code|tech stack|architecture|aws|layer|git gud|request console|truthstake|results?|clients?|collaboration|case studies|repos?|repositor(?:y|ies)|contributions?|contributed|pull requests?|pushes|commits?|stars?|most starred|languages?|metrics?|active days?|busiest month|impact|work history|qualifications|tell me more|explain that|show me another|led|manage teams?|computer vision|machine learning|chatbot|python|swiftui|typescript|javascript|web development|cloud infrastructure|recent activity)\b|résumé/i.test(
      text,
    );
  if (injection.test(text) || (!topic.test(text) && !viewRequest))
    return "Ask about Kah Shin's work, projects, education or interests. For example, ask how he built Lychee AI.";
  return null;
}
