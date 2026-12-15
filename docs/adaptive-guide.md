# Personalised visits

The homepage has a fixed layout. Its hero link and floating compass open `/playground`. The first visit asks for agreement to the local model and conditional Anthropic handoff. A visitor who accepted the original local-only guide sees the revised terms once.

## Decision path

- Selecting a profile arranges the view directly and keeps that role while subsequent messages change the order. Change the role in the top bar or reset to start over.
- Every typed question goes to Needle 3 in a browser worker first. Only a successful single known tool call with no suppression, negation or grounding flags and a confidence score of at least 0.60 is accepted. The cutoff lives in `src/lib/needle-routing.ts`. This score is a routing heuristic.
- When uncertain, the composer sends the question and bounded layout identifiers to `/api/terminal`. The existing Anthropic configuration, Vercel Firewall quota, input validation and read-only tools apply. The server uses Vercel AI SDK structured output. Both paths produce A2UI v0.9 component updates for the site's custom catalog. The client checks all identifiers before using OpenUI and Motion to rearrange the existing sections and articles.
- A worker or model download failure uses a local fallback. It does not send a question to the server. If a handoff fails, a local layout is still available.
- The server needs `ANTHROPIC_API_KEY` and the same Vercel rate limit rule as terminal Q&A. Local development and missing configuration fail closed.

## Usage

Open the chart icon at the top right of the playground for this tab's counts. For aggregate counts on the production domain, filter Umami events by `/playground` and compare the following event totals for the same period.

| Event | What it measures |
| --- | --- |
| `needle_decision` | Typed questions resolved by Needle |
| `llm_handoff` | Questions sent to the terminal endpoint due to uncertainty |
| `llm_success` | Handoffs that returned a valid component update |
| `llm_failed` | Unsuccessful handoffs, including rejected, unconfigured or rate-limited requests |
| `needle_unavailable` | Local fallback after a worker or model failure |

Needle's resolution share is `needle_decision / (needle_decision + llm_handoff)`. Profile buttons do not contribute. Handoffs measure routing, so use the provider dashboard for billable requests and token usage. A single handoff can involve multiple model steps. An interrupted visit can leave a handoff without a recorded outcome.

Umami respects the existing production hostname and privacy controls. Preview counts are tab-local. Analytics exclude message text, model reasoning and exact confidence.

## Storage and controls

- `portfolio.playground.ack.v2` in local storage remembers acceptance for this browser and origin.
- Session storage keeps bounded identifiers in `portfolio.playground.view.v2`, numeric counters in `portfolio.playground.usage.v1` and optional suggestions in `portfolio.playground.activity.v1`. The guide does not persist questions or replies.
- Reset clears the view and optional suggestions, leaving acceptance, counters and the cached public model intact. Clearing browser storage removes them.

## Project context

Vercel AI SDK UI streams typed repository data into the project explorer. The client posts an empty object. The server fetches the same public AngKS repositories for every view, with a one-hour cache. Change the allowlist and local summaries in `src/lib/view-plan.ts`.

Configure these values only on the server in the preview environment or an ignored local environment file.

- `FIRECRAWL_API_URL` is the HTTPS service origin without a path.
- `FIRECRAWL_API_KEY` is its bearer credential.

With both set, the server requests Markdown from the service's v2 scrape endpoint. It falls back to public GitHub READMEs on failures and bundled project notes when offline. Do not use a public client environment variable for the token. The stream reports the source of each project. After changing settings a fresh deployment or cache expiry may be needed.

## Verification

Run `npm ci`, `npm run typecheck`, `npm test` and `npm run build`. The build verifies the Needle runtime and weights. With `npm start`, open `/playground`, acknowledge and select a profile. Try “show me your resume” and “How was Sundown built?”. Check the chart and the network panel. A resolved local question should have no terminal request. The repository stream at `/api/guide-projects` receives only an empty object.
