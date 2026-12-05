# Evidence and verification log

How the six seed guides were checked, what was corrected during research, and what remains unverified. All fetches were done on **2026-12-05** by an AI agent reading official provider documentation; a human reviewed the guides before publication.

## Method

1. Started from each provider's official documentation (fetched live, not from memory).
2. Followed provider-published documentation indexes (`llms.txt`) where they exist — Notion and Meta both publish one, and the generation agent checks for them too.
3. Recorded every load-bearing claim with its source URL, fetch date, and a status. Claims without an official source are marked Unverified, not softened.
4. Console entry points (`console` field in each guide) are the official destinations from the documentation. Account creation and behind-login steps were **not** performed — the assignment does not require completed approvals, and behind-login steps are labeled `You` in the guides.

## What was verified from official sources (selection)

| Claim | Source | Status |
| --- | --- | --- |
| Slack: unlisted distribution is self-serve; SSL required for OAuth redirect URLs; workspace admins can gate installs | docs.slack.dev/app-management/distribution | Verified |
| Slack Marketplace: 10+ active workspaces prerequisite; up to 10 business days preliminary + up to 10 weeks functional review; demo video required | docs.slack.dev/slack-marketplace/slack-marketplace-review-guide/ | Verified |
| GitHub: 100 OAuth apps per owner; 10 callback URLs; expiring tokens mandatory for apps registered from 2027-01-05; GitHub Apps recommended | docs.github.com (creating-an-oauth-app) | Verified |
| GitHub: org OAuth app access restrictions, default-on for new orgs, owner approval per app | docs.github.com (about-oauth-app-access-restrictions) | Verified |
| Notion: public integrations usable without listing; Marketplace listing requires security review; installation scope fixed at creation; OAuth page picker | developers.notion.com (public integrations, authorization) | Verified |
| Shopify: token exchange vs authorization-code grant; per-app scope grants; review statuses; protected customer data levels and null-field behavior | shopify.dev (authentication-authorization, review-process, protected-customer-data) | Verified |
| Google: brand verification 2-3 business days; sensitive scope verification 10 business days; restricted ~6 weeks + paid annual CASA security assessment; 100 new-user cap; Testing status limits (100 test users, 7-day token expiry); openid/email/profile exemption; Personal mode | support.google.com/cloud answers 13463817 & 15549945; developers.google.com production-readiness pages | Verified |
| Meta: Standard vs Advanced Access; Business Verification required for Advanced since 2023-02-01; reviewers must be able to test the app; annual Data Use Checkup | developers.facebook.com (app-review, business-verification, access-levels) | Verified |
| Composio: managed OAuth apps exist for 139 toolkits | docs.composio.dev/toolkits/managed-auth | Verified |

## Corrected during research

- **Initial assumption "Slack requires HTTPS redirect URLs, with a localhost exception"** — the official distribution page confirms SSL is required for OAuth redirect URLs of distributed apps, but no documented localhost exception was found, so the guide states the requirement without the exception.
- **Initial assumption "Notion public integrations need approval before use"** — wrong: a public connection works in any workspace immediately; only the Marketplace listing is reviewed. The guide leads with this.
- **Initial assumption "Google verification is one process"** — it is three layered ones (brand 2-3 business days, sensitive 10 business days, restricted ~6 weeks + assessment), plus Personal mode, which skips verification entirely and was added as a scenario.

## Remains unverified (stated in the guides)

- Meta App Review duration — no official timeline published; community reports vary from days to weeks.
- Shopify App Store review duration — not stated on the review-process page.
- Notion Marketplace security review duration — not published.
- Google security assessment fee amount — the FAQ confirms a fee exists; the amount is not published.
- Whether each `console` URL renders as described today — destinations come from official docs but were not click-tested in a logged-in session.

## Live-agent verification

The generation agent (`agent/generate.py`) re-fetches every URL it cites and downgrades claims whose links fail on generation day. Its output lands in the library as **AI-generated · awaiting review** until a human checks it.
