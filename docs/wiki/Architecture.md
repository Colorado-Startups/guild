# Guild Architecture

| Boundary | Configuration and invariant |
| --- | --- |
| Canonical origin | https://guild.coloradostartups.org. src/redirect.ts rejects external/protocol-relative redirect targets and preserves paths and queries. |
| Engine provenance | Read root product.lock and scripts/sync-upstream.mjs. PR #13 established the historical 595e9eb baseline; older wiki text named a different baseline. Neither historical value replaces the current lock or proves a deployment. Never edit generated .upstream directly. |
| Change path | Engine change through a reviewed upstream PR, explicit lock update and Guild PR. Deployment and live verification remain separate from merge. |
| Community config | guild.config.yaml and scripts/build-halls.mjs define Decision 131 progression, regions and aggregate feed generation. |
| Tiers and financial privacy | Level 0 Trailhead through Level 5 14er. private_metric_usd stays server-side and must not appear in public feeds or responses. |
| Regions | Photon Mountain, Fluxon Ridge, Plasma Prairie, Neuron Basin, Graviton Upland, Therma Mesa and Zeolite Plateau. Preserve canonical slugs and customization boundaries. |
| Recognition | Rolling 30/90-day Sparks, permanent Renown, eight trophies, one Streak Forger Grace Shield per 30 days and 1.5x stage-down mentor boost. Rolling windows are not proof that a reset cron ran. |
| MCP contract | Read-only tools: list_halls, list_topics, get_founder_tiers, get_sparks_leaderboard, list_trophies, list_adventures and get_segmented_leaderboard. Verify actual protocol/metadata and client import behavior; artifact generation is not external certification. |
| Database and storage | D1 guildalf-db, migrations 0001 to 0008 including FTS5, and R2 guildalf-media. Binding identifiers come from configuration, not a copied wiki identifier. |
| Web authentication | Public web OAuth App 4106977 is distinct from the installer client. Activation is recorded in closed Issue #7; do not repeat secret generation. OAuth-start/metadata responses do not prove a completed founder session. |
| Email | Only the Guild subdomain is routed. Preserve the reply mailbox, plus-addressing support and existing Worker target. Apex coloradostartups.org Google Workspace MX remains untouched. |
| Secrets | SESSION_SECRET, GITHUB_WEBHOOK_SECRET, EVENTS_WEBHOOK_SECRET and DISCOURSE_WEBHOOK_SECRET are provisioned out-of-band. No values, personal addresses or member records in git/wiki/logs. |
| Moderation | Admission and moderation decisions remain human-operated. Do not represent AI triage or infrastructure activation as completed member validation. |

## Verification boundaries

| Layer | Proof |
| --- | --- |
| Repository | npm test and npm run guard. Guard success is not proof that every runtime path is private or that all upstream findings are fixed. |
| Worker | Separately check the authorized deployment and public health/redirect behavior. A lock commit is not a live deployment receipt. |
| Wiki | All four original filenames remain represented. Successful publication must record the reviewed source SHA and match each live page to source. |
