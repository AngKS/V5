<!-- BEGIN:nextjs-agent-rules -->

## This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` (resolved from this file's directory; in monorepos the `next` package may not be visible from the repo root) before writing any code. Heed deprecation notices.

This block is written and re-added by `next dev` — verify at `node_modules/next/dist/server/lib/generate-agent-files.js`. Removing it from a diff only re-creates the uncommitted change; committing it with your work keeps the tree clean.

<!-- END:nextjs-agent-rules -->

## Interface copy and layout

- Keep interface copy minimal. Do not add taglines, decorative status labels,
  helper sentences, repeated descriptions or explanatory filler unless the user
  explicitly requests them or they are needed to complete an interaction.
- Use short functional control labels. Show substantive technical content when
  requested, instead of surrounding every component with explanatory text.
- Preserve necessary accessible names, loading/error states and actual content;
  minimal visible copy must not make controls inaccessible.
- For `/engine`, desktop uses a full-viewport factory canvas, a station dropdown
  at the top right and focused-machine popups. Mobile uses stacked canvas/details.
