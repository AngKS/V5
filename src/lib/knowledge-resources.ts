import {
  fieldNotes,
  knowledgeAttribution,
  knowledgeDate,
  noteRepository,
} from "../content/knowledge";
import { site } from "../content/site";
import { profile } from "../content/profile";

// Preview citations should resolve on the deployment that actually has the notes.
// Only use Vercel's system metadata, never an incoming Host header.
const preview = process.env.VERCEL_BRANCH_URL || process.env.VERCEL_URL;
export const resourceOrigin =
  process.env.VERCEL_ENV === "preview" &&
  preview &&
  /^[a-z0-9-]+\.vercel\.app$/i.test(preview)
    ? "https://" + preview
    : site.url;
export const notesUrl = resourceOrigin + "/knowledge";
export const markdownUrl = resourceOrigin + "/KNOWLEDGE.md";
export function knowledgeMarkdown() {
  return (
    [
      "# Kah Shin Ang's field notes",
      knowledgeAttribution + "\n\nLast review · " + knowledgeDate,
      "Kah Shin interned at FWD from March 2022 to February 2023. He returned as a software engineer on a contract from July to September 2023.",
      "[Field notes](" +
        notesUrl +
        ") · [Résumé](" +
        resourceOrigin +
        profile.resume +
        ") · [Agent tools](" +
        resourceOrigin +
        "/api/agent)",
      ...fieldNotes.map((note) => {
        const repo = noteRepository(note);
        return [
          "## " + note.title,
          note.subject +
            " · " +
            note.kind +
            " · [note." +
            note.slug +
            "](" +
            notesUrl +
            "#" +
            note.slug +
            ")",
          note.summary,
          note.detail,
          "Sources: " +
            note.basis +
            (repo ? " · [Repository](" + repo + ")" : ""),
        ].join("\n\n");
      }),
    ].join("\n\n") + "\n"
  );
}
