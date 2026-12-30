# Colorado Startups Guild (`Colorado-Startups/guild`)

Public pretend-customer instance of **Guildalf** (open-source AI-powered **Hero Agent**, [`Colorado-Startups/guildalf`](https://github.com/Colorado-Startups/guildalf)) for the **Colorado Startups Founder Community** at [`https://guild.coloradostartups.org`](https://guild.coloradostartups.org) (`301` redirect from `community.coloradostartups.org`).

> Guildalf is an open-source Hero Agent from Colorado Startups. It runs in your own AI tool and can make mistakes, so inspect its previews and review Cloudflare or GitHub changes before shipping ([`Colorado-Startups/brand@v6.1.0`](https://github.com/Colorado-Startups/brand/releases/tag/v6.1.0), Decisions 147 and 151 to 154; [`61797e5`](https://github.com/Colorado-Startups/brand/commit/61797e565d68f7ef5d9a32f456411a9963139d07), Decisions 155 and 156; docs head [`f52e518`](https://github.com/Colorado-Startups/brand/commit/f52e51812b95cf82a4bac42d84e92ac3d1a900e5)).

## Architecture

```mermaid
flowchart LR
  UP["Colorado-Startups/guildalf<br/>(Apache-2.0 Engine)"] -->|"product.lock + bump.yml"| REPO["Colorado-Startups/guild<br/>(Colorado Decision 131 Config)"]
  REPO -->|"Wrangler Deploy"| EDGE["guild.coloradostartups.org<br/>(Cloudflare Workers + D1 + Optional R2 + /mcp)"]
  PRIV["Colorado-Startups/guild-private<br/>(Ops & Moderation Runbooks)"] -.->|"Human Ops Only"| EDGE
```

## Community Profile

| Setting | Value |
|---|---|
| Canonical Domain | `https://guild.coloradostartups.org` (with `301` from `community.coloradostartups.org`) |
| Progression Tiers | Decision 131 Level 0 Trailhead to Level 5 14er (`private_metric_usd` server-only) |
| Regional Hubs | 7 Colorado Regions (`Photon Mountain`, `Fluxon Ridge`, `Plasma Prairie`, `Neuron Basin`, `Graviton Upland`, `Therma Mesa`, `Zeolite Plateau`) |
| Karma & Recognition | Rolling 30d/90d `Sparks`, permanent `Renown`, and 8 Trophies |
| Auth & PQ Security | `@colorado-startups/post-quantum-encrypted-logins` and `@colorado-startups/character-kit@^1.9.0` via `guildalf@084e1cd` (`/login`, `/security`, Passkeys, `ML-KEM-768` TOTP, public `ML-DSA-65` JWKS, optional Webseidon PQ SSO with host-only cookies and 403 RP/issuer guard, signed one-way PII-free Quest Badge Bridge, A2A `/.well-known/agent-card.json`, SEP-2127 `/mcp/server-card`, `Sec-Fetch-Site` + `Origin` CSRF alignment, base64url session signing with non-breaking legacy hex rotation, and bidirectional `?level=&track=` referral handoff) |
| Isolation & Readiness Gate | [Founders Handoff & Readiness Gate](docs/founders-handoff-and-readiness.md) documents strict D1/cookie/RP isolation from `coloradostartups.org`, `?level=&track=` handoff rules, and the 7-gate homepage re-enable checklist (coordinated with [guild#16](https://github.com/Colorado-Startups/guild/issues/16) and [guild-private#8](https://github.com/Colorado-Startups/guild-private/issues/8)) |
| Public Board & Wiki | [Board #34](https://github.com/orgs/Colorado-Startups/projects/34) has session-sized feature/refactor mini-plans; [Issues](https://github.com/Colorado-Startups/guild/issues) hold defects and bounded fixes; [Wiki](https://github.com/Colorado-Startups/guild/wiki) publication is separate from PR merge |

## Verification

```bash
npm test
npm run guard
node --test tools/pii-guard.test.ts
node tools/pii-guard.ts
```
