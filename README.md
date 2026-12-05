# OAuth Ready

**How hard is it to register an OAuth app with a provider, and how long does approval actually take?**
A library of evidence-backed setup guides for developers building AI agents and integrations, plus a live flow where an agent researches any app and generates its guide in minutes.

- **Live site (library + request flow):** https://arorarushil.github.io/oauth-ready/
- **Request a guide:** https://arorarushil.github.io/oauth-ready/request.html
- **Evidence and verification log:** [EVIDENCE.md](EVIDENCE.md)

## What it is

A developer building an AI agent wants their users to connect an app. Before launch they may need to register an OAuth app with the provider and get it approved. Today that means piecing together documentation, unfamiliar consoles and provider email threads, with no reliable answer to "an hour, or six weeks?"

OAuth Ready answers four questions per app:

1. **How hard is it** — a 4-tier difficulty model, rated *per scenario* (install-where-you-develop / distribute unlisted / marketplace listing / sensitive data), because difficulty is a property of your use case, not the provider.
2. **How long does it take** — hands-on time and approval wait as separate clocks.
3. **What are the requirements and gotchas** — including the ones that block submissions.
4. **What an agent can do vs where you take over** — every step is labeled `Agent`, `You`, or `Either`.

Every guide ends with an **evidence table**: each load-bearing claim links its source and is marked Verified / Source-backed / Community-reported / Unverified. Where a provider publishes no review timeline (Meta, Shopify, Notion), the guide says so instead of inventing a number.

## What's here

- `index.html` / `guide.html` / `request.html` / `about.html` + `assets/` — the whole site. Plain HTML/CSS/JS, no build step, hosted on GitHub Pages.
- `data/guides.json` — the guide library. Six hand-researched guides (Slack, GitHub, Notion, Shopify, Google, Meta), chosen to span all four difficulty tiers.
- `data/tiers.json` — the tier definitions used by the site and the agent.
- `agent/generate.py` — the live research agent (Python stdlib only).
- `.github/workflows/generate-guide.yml` — runs the agent on `guide-request` issues or manual dispatch.
- `.github/ISSUE_TEMPLATE/guide-request.yml` — the request form.

## How the live generation flow works

1. A developer submits an app name or website via the [request page](https://arorarushil.github.io/oauth-ready/request.html), which files a pre-labeled GitHub issue — the issue *is* the work queue: public, auditable, with the agent's progress in comments.
2. The workflow's agent normalizes the input, probes the provider's usual developer-portal locations, checks for an `llms.txt` documentation index, and falls back to web search. It fetches the OAuth, review and verification pages it finds.
3. A model (default: the keyless free tier of Pollinations, no API keys anywhere; endpoint, model and optional key are configurable via `LLM_BASE_URL` / `LLM_MODEL` / `LLM_API_KEY` — GitHub Models, the original default, was retired on 2026-07-30) synthesizes the guide into the same JSON schema as the hand-researched guides. Page content is passed as untrusted data; the model is instructed to cite only fetched URLs and to mark anything unsourced as Unverified.
4. Every cited link is re-fetched; dead links downgrade the claim to Unverified. The guide is committed to this repository and appears on the site as **AI-generated · awaiting review** until a human checks it. The issue gets a comment with the shareable guide link.

## Setup

Nothing to install: the site is static, and the agent runs in GitHub Actions with Python 3.12 standard library only.

To run it yourself:

1. Fork or copy this repo.
2. Settings → Pages → Deploy from a branch → `main` / root.
3. Open an issue with the `guide-request` label titled `Guide request: <app name>`, or run the **Generate guide** workflow manually with an app name.

## Key decisions

- **Difficulty per scenario, not per app.** Google sign-in-only is tier 1; Google with Gmail scopes is tier 4. One number would be wrong both ways.
- **Hands-on time and approval wait are never merged.** You can compress the first; you can only start the second early.
- **Issues as the request interface.** A developer audience already has GitHub accounts; issues give a free, authenticated, public queue with a comment trail the agent can write to. The trade-off (requests require a GitHub login) is stated on the request page.
- **Composio-first check.** Every guide for a Composio-managed toolkit says up front that Composio can provide the OAuth app, because "do I need my own app at all" is the cheapest question to answer.
- **No credentials, no servers.** GitHub Pages + Actions + Models are all free; the agent runs with only the workflow's short-lived `GITHUB_TOKEN`.
- **Untrusted input handling.** Issue text is allowlist-parsed for an app name; fetched pages are wrapped as data, not instructions (prompt-injection hygiene for an agent whose job is reading the open web).

## Limitations

- The agent reads public documentation. It cannot walk consoles behind logins, so "tested by doing" coverage is limited to what is reachable unauthenticated; guides mark the difference.
- Free-tier inference and Actions minutes cap throughput; the retry path degrades to posting raw research links on the issue.
- Review processes change; guides carry a `last_checked` date and the request flow regenerates on demand.
- Scope: OAuth 2.0 authorization-code style app registration only — not API-key-only auth, enterprise SSO, or SDK usage.

## Schema

`data/guides.json` → `{ schema_version, generated_at, guides: [...] }`. Each guide: `slug, app_name, website, category, composio_managed, composio_slug, summary, difficulty{tier,why,by_scenario[]}, time{hands_on,wait,total}, approval{required_for_use,review,summary}, console, docs[], prerequisites[{text,blocking}], steps[{title,detail,owner,link}], gotchas[], agent_split{agent_can[],human_must[]}, evidence[{claim,source_url,source_type,status,checked_at,method}], origin, last_checked, reviewed_by`.
