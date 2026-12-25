# Colorado Startups Guild

> Guildalf is an open-source Hero Agent from Colorado Startups. It runs in your own AI tool and can make mistakes, so inspect its previews and review Cloudflare or GitHub changes before shipping ([`Colorado-Startups/brand@v5.10.0`](https://github.com/Colorado-Startups/brand/releases/tag/v5.10.0), Decision 147).

| Surface | Contract |
| --- | --- |
| Instance | Public customer-style deployment of [Guildalf](https://github.com/Colorado-Startups/guildalf) (open-source AI-powered Hero Agent) at [guild.coloradostartups.org](https://guild.coloradostartups.org). |
| Legacy origin | community.coloradostartups.org redirects to the canonical origin. GET/HEAD use 301; POST uses method-preserving 308. |
| Engine source | [product.lock](https://github.com/Colorado-Startups/guild/blob/main/product.lock) is authoritative. [bump.yml](https://github.com/Colorado-Startups/guild/blob/main/.github/workflows/bump.yml) starts from reviewed main and opens a draft PR against the same base. No automatic latest-main upgrade. |
| Work tracking | [Board #34](https://github.com/orgs/Colorado-Startups/projects/34) holds session-sized improvements. [Issues](https://github.com/Colorado-Startups/guild/issues) hold bounded defects. Do not infer an empty backlog from closed bootstrap Issues. |
| Deployment prerequisite | [Issue #16](https://github.com/Colorado-Startups/guild/issues/16) tracks the clean-checkout Wrangler dependency gap. Consult its current state before following deployment instructions. |
| Public data | Aggregate hall/region output only. No member-level records, personal addresses, private financial figures or secret values in this repository or wiki. |

## Observed live behavior

| Read-only check, 2026-12-16 | Observation and limit |
| --- | --- |
| GET /health | HTTP 200, service guildalf, reported version 0.2.0, D1/R2 available. This is health evidence, not an attestation of the deployed Git SHA. |
| HEAD legacy origin | HTTP 301 to https://guild.coloradostartups.org/. POST redirect behavior is separately covered by repository tests. |
| GET /.well-known/oauth-protected-resource | HTTP 200 with the public /mcp resource and read scopes. This does not establish a complete authorization-server flow, founder session or compatibility with every external client. |

## Navigation and publication

| Artifact | Source |
| --- | --- |
| Architecture and privacy requirements | [Architecture](Architecture) |
| Operator verification and handoff | [Agent-Handoff](Agent-Handoff) |
| Reviewed wiki source | [docs/wiki](https://github.com/Colorado-Startups/guild/tree/main/docs/wiki) |
| Publication boundary | Main-only workflow records the actual checkout SHA and refuses unrepresented live pages. Wiki publication does not deploy the Worker or change product.lock. |
