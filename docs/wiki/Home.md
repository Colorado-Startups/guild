# Colorado Startups Guild

> Guildalf is an open-source Hero Agent from Colorado Startups. It runs in your own AI tool and can make mistakes, so inspect its previews and review Cloudflare or GitHub changes before shipping ([`Colorado-Startups/brand@v6.1.0`](https://github.com/Colorado-Startups/brand/releases/tag/v6.1.0), Decisions 147 and 151 to 154; [`61797e5`](https://github.com/Colorado-Startups/brand/commit/61797e565d68f7ef5d9a32f456411a9963139d07), Decisions 155 and 156; docs head [`f52e518`](https://github.com/Colorado-Startups/brand/commit/f52e51812b95cf82a4bac42d84e92ac3d1a900e5)).

| Surface | Contract |
| --- | --- |
| Instance | Public customer-style deployment of [Guildalf](https://github.com/Colorado-Startups/guildalf) (open-source AI-powered Hero Agent) at [guild.coloradostartups.org](https://guild.coloradostartups.org). |
| Legacy origin | community.coloradostartups.org redirects to the canonical origin. GET/HEAD use 301; POST uses method-preserving 308. |
| Engine source | [product.lock](https://github.com/Colorado-Startups/guild/blob/main/product.lock) is authoritative. [bump.yml](https://github.com/Colorado-Startups/guild/blob/main/.github/workflows/bump.yml) starts from reviewed main and opens a draft PR against the same base. No automatic latest-main upgrade. |
| Work tracking | [Board #34](https://github.com/orgs/Colorado-Startups/projects/34) holds session-sized improvements. [Issues](https://github.com/Colorado-Startups/guild/issues) hold bounded defects. Do not infer an empty backlog from closed bootstrap Issues. |
| Deployment prerequisite | [Issue #16](https://github.com/Colorado-Startups/guild/issues/16) tracks the clean-checkout Wrangler dependency gap. Consult its current state before following deployment instructions. |
| Isolation & readiness gate | [Founders Handoff & Readiness Gate](https://github.com/Colorado-Startups/guild/blob/main/docs/founders-handoff-and-readiness.md) covers strict D1/cookie/RP isolation from `coloradostartups.org`, bidirectional `?level=&track=` referral handoff, and the 7-gate checklist before returning `<FounderLevels />` to `/` (linked to [guild-private#8](https://github.com/Colorado-Startups/guild-private/issues/8) and [guild#16](https://github.com/Colorado-Startups/guild/issues/16)). |
| Public data | Aggregate hall/region output only. No member-level records, personal addresses, private financial figures or secret values in this repository or wiki. |

## Observed live behavior

| Read-only check, 2026-12-30 (`guild@045293a`, `guildalf@bab3777`, Worker `cfe42a6d-6acc-4291-b4ac-a12e293387a1`) | Observation and limit |
| --- | --- |
| GET /health | HTTP 200, D1/R2 available. Health alone does not attest a completed founder session. |
| HEAD legacy origin | HTTP 301 to https://guild.coloradostartups.org/ (historical 2026-12-16 check) and HTTP 301 on `/.well-known/agent-card.json` (2026-12-30). POST 308 redirect behavior is covered by repository tests. |
| GET /api/auth/status | HTTP 200 with `passkeys_enabled`, `totp_enabled`, `password_auth_enabled`, `signing_jwks_enabled`, `ai_connectors_enabled`, and `webseidon_sso_enabled` all `true`. |
| GET /.well-known/jwks.json | HTTP 200 returning public-only `AKP` `ML-DSA-65` key (`kid: guildalf-dsa-v2`). |
| GET /.well-known/agent-card.json | HTTP 200 (`a2a/1.0`, `slug: guildalf`, 7 skills, `capabilities.pqFederation: true`, `ETag`, CORS `*`, `nosniff`); `If-None-Match` returns HTTP 304. |
| GET /mcp/server-card | HTTP 200 (`application/mcp-server-card+json`, `name: io.github.Colorado-Startups/guildalf`, `ETag`, CORS `*`); `If-None-Match` returns HTTP 304; `OPTIONS` returns HTTP 204. |
| GET /.well-known/oauth-authorization-server & /.well-known/oauth-protected-resource | HTTP 200 for D1-backed OAuth 2.1 AI connector metadata and `/mcp` resource metadata. This does not establish compatibility with every external client. |
| GET /login & GET /security | HTTP 200 with strict CSP; visually verified live on `guild.coloradostartups.org` with green `Edge TLS: pq:X25519MLKEM768` badge. |
| POST /auth/logout (`Sec-Fetch-Site: cross-site`) | HTTP 403 `csrf_origin_mismatch` even with matching `Origin`. |
| POST /auth/webseidon/sso | HTTP 401 `missing_header` on Guild origin; HTTP 403 `csrf_origin_mismatch` from `https://coloradostartups.org`. |
| Referral handoff check, 2026-12-30 (`guild@893ec31`, `guildalf@084e1cd`, Worker `92e1649a-ce9c-4025-a8d4-1578cb0fb643`, `website@246ad808`) | Live Chrome DevTools + `curl`: `GET /health` `200` (`d1: true`, `r2: true`), `GET /api/auth/status` (`host_only: true`, `isolated_from_website: true`), `HEAD community.coloradostartups.org/?level=L3&track=capital` and `/tiers?level=L3&track=capital` `301` preserving query, `/?level=L3&track=capital` renders `data-referral-handoff="true"` + `Level 3 Timberline (Capital-Led Track)` HUD, `/tiers?level=L3&track=capital` sets `aria-current="true"` on `Capital-Led Track` and `Preview Level 3`, `0` `private_metric_usd` leaks across `/api/halls`, `/api/topics`, `/api/tiers`, `0` cookies, `0` `Set-Cookie`, `0px` overflow; `coloradostartups.org/` has `0` `[data-ascent-stage]` and `/founders/?level=L3&track=capital_led#waitlist` initializes `L3` + `capital` + `stage="growth"` + `[data-guild-cta]`. |

## Navigation and publication

| Artifact | Source |
| --- | --- |
| Architecture and privacy requirements | [Architecture](Architecture) |
| Operator verification and handoff | [Agent-Handoff](Agent-Handoff) |
| Reviewed wiki source | [docs/wiki](https://github.com/Colorado-Startups/guild/tree/main/docs/wiki) |
| Publication boundary | Main-only workflow records the actual checkout SHA and refuses unrepresented live pages. Wiki publication does not deploy the Worker or change product.lock. |
