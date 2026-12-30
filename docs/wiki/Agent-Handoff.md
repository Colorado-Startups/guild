# Guild Agent Handoff

| Role | Boundary |
| --- | --- |
| Devin | Autonomous executor for routine scoped engineering and verification after tracing contracts, callers and tests. |
| Owner | Critical product/privacy decisions, billing and passkeys. No financial or release action is authorized by green CI. |
| Repository | Public deployed-instance configuration, not private commercial packaging or operations records. |

## Canonical queue

| Work | Destination and next proof |
| --- | --- |
| GL-1 PQ encrypted logins, Webseidon SSO & Quest Badge Bridge | Completed (`guildalf` `PR #94` `a9c220f`, `guild` `PR #28` `f2a0a49`). PQ secrets provisioned, remote D1 migration `0009` applied on `guildalf-db`, and Worker version `bfbcfbd9-d631-43ac-b25c-323d52a99e5e` verified live on `2026-12-30`. |
| GL-3 `character-kit` discovery cards, CSRF gate & cookie normalization | Completed (`guildalf` `PR #97` `bab3777`, `guild` `PR #31` `045293a`). Worker version `cfe42a6d-6acc-4291-b4ac-a12e293387a1` verified live on `2026-12-30` (`/.well-known/agent-card.json`, `/mcp/server-card`, `Sec-Fetch-Site` + `Origin` CSRF, base64url session signing with legacy hex dual-verify/rotation). |
| Founders Guild isolation & `/founders/` quest handoff (Board #34 P1) | Gates 1 and 2 live verified `2026-12-30` (`guildalf#99` `084e1cd`, `guild#33` `893ec31`, Worker `92e1649a-ce9c-4025-a8d4-1578cb0fb643`, `website#683` `246ad808`). See [docs/founders-handoff-and-readiness.md](https://github.com/Colorado-Startups/guild/blob/main/docs/founders-handoff-and-readiness.md). Gates 3 to 6 remain open in [guild-private#8](https://github.com/Colorado-Startups/guild-private/issues/8) and [Issue #16](https://github.com/Colorado-Startups/guild/issues/16); Gate 7 awaits explicit owner sign-off. |
| Clean-checkout deployment tooling | [Issue #16](https://github.com/Colorado-Startups/guild/issues/16). Establish a declared reproducible Wrangler executable before calling a clean deployment path verified. |
| Aggregate regional adventure feed | Session-sized mini-plan on [Board #34](https://github.com/orgs/Colorado-Startups/projects/34). Preserve zero-PII output and canonical regions; do not combine unrelated defects into this feature. |
| Existing source correction | [PR #15](https://github.com/Colorado-Startups/guild/pull/15) isolates bump workflows to reviewed main. It did not dispatch an upstream bump, update the pin or deploy the Worker. |
| Current defects | [Issues](https://github.com/Colorado-Startups/guild/issues), including relevant linked upstream findings. Historical bootstrap closure is not evidence that the current backlog is empty. |

## Verification and shipping

| Gate | Command or requirement |
| --- | --- |
| Local tests | npm test. Includes redirect origin/path/method cases, aggregate feed parsing, bump isolation and wiki publication guards. |
| PII and prose | npm run guard. Keep member-level records, personal addresses and secret values out of public artifacts. |
| Upstream update | Review product.lock and .github/workflows/bump.yml. Never edit generated .upstream. Use the same reviewed main for checkout and PR base. |
| Live health | curl -fsS https://guild.coloradostartups.org/health. Health does not attest a Git revision or founder session. |
| Legacy redirect | HEAD https://community.coloradostartups.org/ must resolve to the canonical origin with 301; repository tests separately check POST 308. |
| PR | DCO-signed branch commit, draft PR, green required CI, ordinary review and fresh independent exact-head review, then squash merge without bypass. |
| Wiki | Preserve unique live-only content before publication. Require a successful source-SHA-recording run and compare all four live pages with merged source. No implicit deletion. |
| Retirement | Separate Issue closure, Project membership removal and permanent deletion. Preserve obligations and repair references first; exact-target approval precedes permanent deletion. |

This wiki change does not deploy, update the upstream pin, provision secrets, change DNS or perform admission/moderation actions.
