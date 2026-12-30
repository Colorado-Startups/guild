# Guild Architecture

| Boundary | Configuration and invariant |
| --- | --- |
| Canonical origin | https://guild.coloradostartups.org. src/redirect.ts rejects external/protocol-relative redirect targets and preserves paths and queries (including `?level=&track=` referrals). |
| Referral handoff & homepage gate | [docs/founders-handoff-and-readiness.md](https://github.com/Colorado-Startups/guild/blob/main/docs/founders-handoff-and-readiness.md) defines bidirectional `?level=&track=` normalization (`L0` to `L5`, `revenue`/`revenue_led`/`revenue-led`, `capital`/`capital_led`/`capital-led`), strict D1/R2/cookie/RP isolation from `coloradostartups.org`, and the 7-gate homepage re-enable checklist. |
| Engine provenance | Read root product.lock and scripts/sync-upstream.mjs. PR #13 established the historical 595e9eb baseline; older wiki text named a different baseline. Neither historical value replaces the current lock or proves a deployment. Never edit generated .upstream directly. |
| Change path | Engine change through a reviewed upstream PR, explicit lock update and Guild PR. Deployment and live verification remain separate from merge. |
| Community config | guild.config.yaml and scripts/build-halls.mjs define Decision 131 progression, regions and aggregate feed generation. |
| Tiers and financial privacy | Level 0 Trailhead through Level 5 14er. private_metric_usd stays server-side and must not appear in public feeds or responses. |
| Regions | Photon Mountain, Fluxon Ridge, Plasma Prairie, Neuron Basin, Graviton Upland, Therma Mesa and Zeolite Plateau. Preserve canonical slugs and customization boundaries. |
| Recognition | Rolling 30/90-day Sparks, permanent Renown, eight trophies, one Streak Forger Grace Shield per 30 days and 1.5x stage-down mentor boost. Rolling windows are not proof that a reset cron ran. |
| MCP contract | Read-only tools: list_halls, list_topics, get_founder_tiers, get_sparks_leaderboard, list_trophies, list_adventures and get_segmented_leaderboard. Discovery exposes A2A `/.well-known/agent-card.json` (`a2a/1.0`) and SEP-2127 `/mcp/server-card` via `@colorado-startups/character-kit@^1.9.0`. Verify actual protocol/metadata and client import behavior; artifact generation is not external certification. |
| Worker runtime & entrypoint | `wrangler.jsonc` enables `nodejs_compat` and `webcrypto_modern_algorithms`; CI runs Node 26. `src/worker.ts` forwards `fetch` (`ctx`), `email`, and `scheduled` handlers to `.upstream` (including expired auth record cleanup). |
| Database and storage | D1 guildalf-db, migrations 0001 to 0009 (including FTS5 and `0009_pq_auth_and_badge_bridge.sql`, applied remotely on `2026-12-30`), and R2 guildalf-media. Binding identifiers come from configuration, not a copied wiki identifier. |
| Web authentication & PQ security | Standalone `@colorado-startups/post-quantum-encrypted-logins` routes (`/login`, `/security`, `/api/auth/status`, `/.well-known/jwks.json`, `/.well-known/oauth-authorization-server`, `/.well-known/oauth-protected-resource`) with Passkeys, `ML-KEM-768` encrypted TOTP, password auth, and optional Webseidon `ML-DSA-65` SSO (`WEBSEIDON_SSO_ISSUER=https://coloradostartups.org`, `WEBSEIDON_SSO_JWKS_URL=https://coloradostartups.org/.well-known/jwks.json`, `WEBSEIDON_SSO_AUDIENCE=guildalf`). Aligns CSRF verification to `character-kit` `Sec-Fetch-Site` + `Origin` (no `Referer` fallback) and normalizes `guildalf_session` signing to base64url with dual-verify and transparent rotation for legacy hex cookies. Preserves strict Guild/website auth isolation, host-only cookies, and 403 RP/issuer guard. Public web OAuth App 4106977 remains distinct from the installer client (closed Issue #7). |
| Email | Only the Guild subdomain is routed. Preserve the reply mailbox, plus-addressing support and existing Worker target. Apex coloradostartups.org Google Workspace MX remains untouched. |
| Secrets | `SESSION_SECRET`, `GITHUB_CLIENT_ID`, `GITHUB_CLIENT_SECRET`, `GITHUB_WEBHOOK_SECRET`, `EVENTS_WEBHOOK_SECRET`, `DISCOURSE_WEBHOOK_SECRET`, `PQ_SIGNING_SEED_V2`, `PQ_KEM_PRIVATE_SEED_V1`, `PASSWORD_PEPPER`, and optional `QUEST_BADGE_BRIDGE_SECRET` (plus optional `QUEST_BADGE_BRIDGE_WEBHOOK_URL` var; live `/api/auth/status` reports `badge_bridge_enabled: false`) are provisioned out-of-band. No values, personal addresses or member records in git/wiki/logs. |
| Moderation | Admission and moderation decisions remain human-operated. Do not represent AI triage or infrastructure activation as completed member validation. |

## Verification boundaries

| Layer | Proof |
| --- | --- |
| Repository | npm test and npm run guard. Guard success is not proof that every runtime path is private or that all upstream findings are fixed. |
| Worker | Separately check the authorized deployment and public health/redirect behavior. A lock commit is not a live deployment receipt. |
| Wiki | All four original filenames remain represented. Successful publication must record the reviewed source SHA and match each live page to source. |
