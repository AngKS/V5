# Personalised visits

The homepage has a fixed layout. Its hero link and floating compass open `/playground`. The first visit asks for agreement to the local model and conditional Anthropic handoff. A visitor who accepted the original local-only guide sees the revised terms once.

## Decision path

- Selecting a profile arranges the view directly and keeps that role while subsequent messages change the order. Change the role in the top bar or reset to start over.
- Before inference the composer checks up to 24 validated layouts held in memory for five minutes. Keys use SHA-256 over the Unicode-normalized, whitespace-collapsed question. Case, dates, project names and negations matter. Provider answers require the original or resulting view. An intervening question can reuse a local answer if the pinned role and local search plan are unchanged. Contextual follow-ups, errors and temporary fallbacks bypass reuse. A profile selection, reset or reload clears the cache.
- On a miss the browser worker runs Needle 3. A decision requires a single recognized tool, no suppression, negation or grounding flags, and confidence of at least 0.60. Clear layout requests can override a conflicting guess or rescue a weak tool match through a separate local rule. Mixed intents, negations and synthesis requests remain eligible for handoff. Off-topic questions and worker failures stay local.
- For eligible requests on Vercel, the composer sends the question and bounded layout identifiers to `/api/terminal`. The existing `ANTHROPIC_API_KEY`, Vercel Firewall quota, validation and read-only tools apply. The server uses Vercel AI SDK structured output. The Cloud preview runs without the Vercel quota and answers locally.
- A failed handoff falls back to local search. The client pauses remote attempts for 15 seconds after transient errors, one minute after quota or firewall failures and five minutes after access or configuration errors. Longer numeric Retry-After values are respected up to ten minutes. A rejected question or malformed answer does not pause other questions.
- Both paths produce A2UI v0.9 updates for the site's component catalog. After validation the first section determines the lead story. The contents menu, numbered sections and reading order follow the generated sequence. OpenUI and Motion keep the individual components mounted as they move. On wide screens adjacent charts share a row, and key figures can run beside experience or results.

## Evidence and charts

After acknowledgement the client loads `/api/insights` and a self-hosted 2.2 MB quantized [Potion Base 2M](https://huggingface.co/minishlab/potion-base-2M) model. The endpoint accepts no search terms. The same hybrid search runs in the browser for local answers and on the server for an Anthropic handoff. It combines cosine similarity with exact names, term coverage and domain vocabulary. If the model fails to load, name and term matching still work. Rebuild the checked-in model asset with `node scripts/pack-search.mjs`. The packer verifies the upstream file hashes.

| A2UI section | What it shows | Example question |
| --- | --- | --- |
| `Sources` | Up to three linked résumé excerpts or public repository cards | Compare Layer and MelonSpeak |
| `Metrics` | Résumé figures with their units and project context | What impact did he have? |
| `Contributions` | Monthly profile contributions and active days | Which month had the most GitHub contributions? |
| `Recent` | Public push and pull request events grouped by repository | Which repos has he contributed to? |
| `Languages` | Repository counts by primary language and the most starred projects | Which GitHub repos have the most stars? |

The catalog uses the public résumé extraction, public repository descriptions, topics, selected README summaries and reviewed project notes. It excludes empty, archived and forked repositories from statistics. GitHub requests use fixed endpoints with hourly revalidation. Contribution totals must match the public profile calendar. The first and last months can be partial. The calendar combines activity types and may include anonymous private activity. It cannot attribute commits to repositories. Recent work uses up to 100 public events, shows the ten busiest matching repositories and counts events rather than distinct pull requests. Missing data remains unavailable.

The model can arrange the catalog. Application code chooses the source IDs, constructs the links and calculates every chart from source data. A saved layout stores public reference IDs and chart state. It contains no search text or vectors.

## Usage

Open the chart icon at the top right of the playground for this tab's counts. For aggregate counts on the production domain, filter Umami events by `/playground` and compare the following event totals for the same period.

| Event | What it measures |
| --- | --- |
| `needle_decision` | Typed questions resolved by Needle |
| `local_layout` | Clear layout requests handled by local rules |
| `layout_cache_hit` | Questions resolved from the in-memory cache without inference |
| `llm_skipped` | Local fallback because a question was out of scope or remote service was disabled or paused |
| `llm_handoff` | Questions sent to the terminal endpoint due to uncertainty |
| `llm_success` | Handoffs that returned a valid component update |
| `llm_failed` | Unsuccessful handoffs, including rejected, unconfigured or rate-limited requests |
| `needle_unavailable` | Local fallback after a worker or model failure |

Count a typed message once by summing Needle decisions, rule matches, cache hits, skipped handoffs, worker failures and handoff attempts. The chart divides Needle decisions by actual Needle runs, excluding cache hits and worker failures. The local share counts messages without a handoff. Completed and failed handoffs are outcomes of attempts and must be excluded from the denominator. Profile buttons do not contribute. Handoffs measure routing, so use the provider dashboard for billable requests and token usage. A single handoff can involve multiple model steps. An interrupted visit can leave a handoff without a recorded outcome.

Umami respects the existing production hostname and privacy controls. Preview counts are tab-local. Analytics exclude message text, model reasoning and exact confidence.

In Vercel Preview, **Model usage → Test routing** runs two fixed prompts through the real worker. It expects a local résumé decision followed by one handoff for a question about Sundown. A passing run requires a validated A2UI answer from the guarded terminal endpoint. Diagnostics have separate counters. A live test consumes provider quota.

## Storage and controls

- `portfolio.playground.ack.v2` in local storage remembers acceptance for this browser and origin.
- Session storage keeps bounded identifiers in `portfolio.playground.view.v2`, numeric counters in `portfolio.playground.usage.v1`, failure categories in `portfolio.playground.failures.v1` and optional suggestions in `portfolio.playground.activity.v1`. The guide does not persist questions or replies.
- Reset clears the view and optional suggestions, leaving acceptance, counters and the cached public model intact. Clearing browser storage removes them.

## Project context

Vercel AI SDK UI streams typed repository data into the project explorer. The client posts an empty object. The server fetches the same public AngKS repositories for every view, with a one-hour cache. Change the allowlist and local summaries in `src/lib/view-plan.ts`.

Configure these values only on the server in the preview environment or an ignored local environment file.

- `FIRECRAWL_API_URL` is the HTTPS service origin without a path.
- `FIRECRAWL_API_KEY` is its bearer credential.

With both set, the server requests Markdown from the service's v2 scrape endpoint. It falls back to public GitHub READMEs on failures and bundled project notes when offline. Do not use a public client environment variable for the token. The stream reports the source of each project. After changing settings a fresh deployment or cache expiry may be needed.

## Verification

Run `npm ci`, `npm run typecheck`, `npm test` and `npm run build`. The build verifies the Needle runtime and weights. With `npm start`, open `/playground`, acknowledge and select a profile. Try “show me your resume” and “How was Sundown built?”. Check the chart and the network panel. A resolved local question should have no terminal request. The repository stream at `/api/guide-projects` receives only an empty object.

Run `node --import tsx scripts/benchmark-needle.cjs` from the project root after model setup. It exercises the real worker and tool descriptions on 35 synthetic questions. The endpoint is stubbed. The test checks layout selection and deferral only. It does not assess answer quality, real traffic or provider availability.
