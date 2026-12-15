# Adaptive portfolio guide

The experiment lives on the homepage. The default site is server rendered and works without the guide. The guide loads the OpenUI Lang renderer only when a view is selected. A visitor's initial choice, a direct phrase match, or a Needle tool call produces a validated local plan. Only the six components registered in `page-renderer.tsx` can appear in the generated program. Visitors can also request specific projects such as Layer. Neither search text nor README text is executed as OpenUI code.

## Storage and controls

- `portfolio.guide.ack.v1` in local storage records acknowledgement for this browser and origin. A new browser or origin, clearing site data or blocked browser storage can cause the agreement to appear again.
- `portfolio.view.v1` in session storage records the layout, selected work and repository identifiers for this tab. The guide stores optional activity separately under `portfolio.guide.v2`. The search string is never persisted.
- Reset restores the default layout and clears the tab's guide activity and view. It leaves the acknowledgement and the cached public model intact. Visitors can disable activity suggestions independently.

## Project context

Vercel AI SDK UI streams typed repository data into the project explorer. The client posts an empty object. The server fetches the same public AngKS repositories for every view, with a one-hour cache. Change the allowlist and local summaries in `src/lib/view-plan.ts`.

Configure these values only on the server in the preview environment or an ignored local environment file.

- `FIRECRAWL_API_URL` is the HTTPS service origin without a path.
- `FIRECRAWL_API_KEY` is its bearer credential.

With both set, the server requests Markdown from the service's v2 scrape endpoint. It falls back to public GitHub READMEs on failures and bundled project notes when offline. Do not use a public client environment variable for the token. The stream reports the source of each project. After changing settings a fresh deployment or cache expiry may be needed.

## Verification

Run `npm ci`, `npm run typecheck`, `npm test`, and `npm run build`. The build verifies and stages the Needle runtime and weights. For a browser check run `npm start`, open the guide, acknowledge once, and try each view. Search for “show me Layer”, reload the page, then reset and reopen. Inspect `/api/guide-projects` in the network panel to verify the empty request body and streamed source labels. Motion and CSS handle visual transitions, including reduced-motion preferences. Umami's hostname and privacy checks remain in effect.
