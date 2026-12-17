import {
  fieldNotes,
  knowledgeAttribution,
  knowledgeDate,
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
      "# Kah Shin Ang — Field notes",
      knowledgeAttribution + " Reviewed " + knowledgeDate + ".",
      "The FWD internship ran from March 2022 to February 2023. The July to September 2023 engineering contract was a separate role.",
      "[Field notes](" +
        notesUrl +
        ") · [Résumé](" +
        resourceOrigin +
        profile.resume +
        ") · [Agent tools](" +
        resourceOrigin +
        "/api/agent)",
      ...fieldNotes.map((note) =>
        [
          "## " + note.subject + " — " + note.title,
          "**" +
            note.kind +
            "** · [note." +
            note.slug +
            "](" +
            notesUrl +
            "#" +
            note.slug +
            ")",
          note.summary,
          note.detail,
          "Source material — " +
            note.basis +
            (note.repo
              ? " · [Repository](" + profile.github + "/" + note.repo + ")"
              : ""),
        ].join("\n\n"),
      ),
    ].join("\n\n") + "\n"
  );
}
