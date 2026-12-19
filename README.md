# Colorado Startups Guild (`Colorado-Startups/guild`)

Public pretend-customer instance of [`Colorado-Startups/guildalf`](https://github.com/Colorado-Startups/guildalf) for the **Colorado Startups Founder Community** at [`https://guild.coloradostartups.org`](https://guild.coloradostartups.org) (`301` redirect from `community.coloradostartups.org`).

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
| Progression Tiers | Decision 131 `L0` Trailhead to `L5` 14er (`private_metric_usd` server-only) |
| Regional Hubs | 7 Colorado Regions (`Photon Mountain`, `Space Peak`, `Fusion Canyon`, `Genome Basin`, `Aero Plateau`, `Therma Caldera`, `Helios Mesa`) |
| Karma & Recognition | Rolling 30d/90d `Sparks`, permanent `Renown`, and 8 Trophies |
| Public Board & Wiki | [Board #34](https://github.com/orgs/Colorado-Startups/projects/34) has session-sized feature/refactor mini-plans; [Issues](https://github.com/Colorado-Startups/guild/issues) hold defects and bounded fixes; [Wiki](https://github.com/Colorado-Startups/guild/wiki) publication is separate from PR merge |

## Verification

```bash
node --test tools/pii-guard.test.ts
node tools/pii-guard.ts
```
