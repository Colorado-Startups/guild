# Founders Guild Isolation, Referral Handoff & Homepage Re-Enable Readiness Gate

Canonical contract for keeping `guild.coloradostartups.org` strictly isolated from `coloradostartups.org`, passing `?level=&track=` referrals cleanly between `/founders/` and the Guild, and gating the return of `<FounderLevels />` to the `coloradostartups.org` homepage (Board `#34` P1 card `PVTI_lADOE8y6T84BvimKzhUfksE`).

## 1. Strict Isolation Boundary

| Surface | `coloradostartups.org` (General Community) | `guild.coloradostartups.org` (Founders Guild) | Isolation Invariant |
| --- | --- | --- | --- |
| D1 Database | `coloradostartups` (`7aa9f992-c819-49db-9fc1-341fbb6b0e33`); staging `coloradostartups-staging` (`8f32e27e-e1a2-4bf3-8704-d3e48096d9cb`) | `guildalf-db` (`2aec799f-9baa-42ad-9015-995afd9c7de7`) | Separate D1 bindings and IDs; `founders_waitlist` is in `ISOLATED_TENANT_TABLES` and never coupled to `community_members` |
| R2 Storage | `cs-downloads` | `guildalf-media` | Separate bucket bindings; no shared objects |
| Auth Cookies | `cs_session`, `cs_logged_in`, `cs_mfa_pending` | `guildalf_session`, `guildalf_oauth_state`, `guildalf_pq_session`, `guildalf_pq_logged_in` | Strictly host-only (zero `Domain=` attribute), `Secure`, `SameSite=Lax`, `HttpOnly` on session cookies |
| RP / Issuer Guard | `resolvePasskeyRp()` and `resolveVerifiedMemberIssuer()` explicitly block `guild.coloradostartups.org` (`403`) | `resolveGuildRpAndIssuer()` explicitly blocks `coloradostartups.org` and `www.coloradostartups.org` (`403`) | Mutual host denylists prevent cross-origin token or passkey confusion |
| CSRF Defense | Same-origin `Sec-Fetch-Site` + exact `Origin` checks | `character-kit` `Sec-Fetch-Site` + exact `Origin` checks (no `Referer` fallback) | Rejects cross-origin state mutations with `403` |
| GitHub OAuth | Separate community OAuth flows | Dedicated web OAuth App `4106977` (distinct from installer Device Flow) | Separate client credentials provisioned out-of-band |
| Email Routing | Apex `coloradostartups.org` keeps Google Workspace MX (Email Routing `disabled`) | Subdomain `guild.coloradostartups.org` only (`INBOUND_EMAIL_DOMAIN="guild.coloradostartups.org"`) | Zero apex MX changes; replies verify HMAC tokens via `postal-mime` |
| Worker Routes | `coloradostartups.org` (never `guild.*`) | `guild.coloradostartups.org` and legacy `community.coloradostartups.org` (`301` GET/HEAD, `308` POST) | No wildcard `*.coloradostartups.org` Worker routes |
| Financial Privacy | Waitlist stores stage category only (`idea`, `launch`, `growth`), zero raw dollars | `private_metric_usd` stays server-only in D1; excluded from HTML, JSON APIs, and MCP | Zero dollar metrics transmitted across origins or exposed publicly |

## 2. End-to-End `?level=&track=` Referral Handoff Contract

```mermaid
flowchart LR
  WEB["coloradostartups.org/founders/<br/>(FounderLevels + 3D Guildalf Quest)"] -->|"Enter Guild<br/>?level=L3&track=capital"| GUILD["guild.coloradostartups.org/<br/>(HUD Preview + Referral Callout)"]
  LEG["community.coloradostartups.org/tiers<br/>?level=L3&track=capital"] -->|"301 GET/HEAD (308 POST)<br/>Query Preserved"| TIERS["guild.coloradostartups.org/tiers<br/>?level=L3&track=capital"]
  GUILD -->|"Compare Tiers"| TIERS
  GUILD -->|"Apply on Waitlist<br/>?level=L3&track=capital#waitlist"| WEB
  TIERS -->|"Join Waitlist<br/>?level=L3&track=capital#waitlist"| WEB
  GUILD -->|"Visit Level Hall"| HALL["guild.coloradostartups.org/halls/l3-timberline"]
```

| Parameter | Accepted Inputs (case-insensitive) | Guild Canonical Value | Waitlist / Website Value | Waitlist Stage Mapping | Invalid Fallback |
| --- | --- | --- | --- | --- | --- |
| `level` | `L0`, `L1`, `L2`, `L3`, `L4`, `L5` | `L0` to `L5` (`Level 0` to `Level 5`) | `L0` to `L5` | `L0 -> idea`, `L1 -> launch`, `L2..L5 -> growth` | `/` hides referral banner; `/tiers` defaults to `L0`; `/founders/` ignores preview (`null`) |
| `track` | `revenue`, `revenue_led`, `revenue-led` | `revenue_led` (`Revenue-Led Track`) | `revenue` (`Revenue-Led Crest`) | Preserved in crest preview only | `/founders/` defaults to `revenue`; Guild defaults to `exploring` when invalid or `revenue_led` when `?level=` is valid without `?track=` |
| `track` | `capital`, `capital_led`, `capital-led` | `capital_led` (`Capital-Led Track`) | `capital` (`Capital-Led Crest`) | Preserved in crest preview only | Same as above |
| `track` | `exploring` | `exploring` (`Exploring Track`) | `revenue` (waitlist UI has 2 tracks) | Preserved in crest preview only | Same as above |

Rules:
- Legacy `community.coloradostartups.org` redirects preserve `?level=&track=` verbatim on `301` (`GET`/`HEAD`) and `308` (`POST`).
- On `coloradostartups.org/founders/`, `applyLevelQueryToWaitlist` never overrides a user's existing draft stage value and transmits only the coarse `stage` category to `POST /api/waitlist`.
- On `guild.coloradostartups.org`, raw `$` revenue/capital figures never appear in query strings, public SSR HTML, JSON APIs, or MCP responses.

## 3. Homepage Re-Enable Readiness Gate Checklist

`<FounderLevels />` remains hosted on `coloradostartups.org/founders/` (linked under `Community -> Founders Guild`, shipped via Board `#13` Card C7 `Done`) until **all 7 gates** below are verified and signed off.

| # | Readiness Gate | Required Evidence | Owner | Status (`2026-12-30`) | Tracking |
| --- | --- | --- | --- | --- | --- |
| 1 | Strict session, cookie & D1 isolation | Automated config/cookie tests + mutual `403` RP/issuer guards + live header/cookie check | Engineering | Pass | This doc + `src/worker.test.ts` |
| 2 | End-to-end `?level=&track=` referral handoff | Unit/DOM/SSR tests + live round-trip check across `/founders/`, `guild/`, `guild/tiers`, and `community` `301` | Engineering | Pass (live verified `2026-12-30` on `guild@893ec31` / `guildalf@084e1cd` / Worker `92e1649a-ce9c-4025-a8d4-1578cb0fb643` and `website@246ad808`) | [`guildalf#99`](https://github.com/Colorado-Startups/guildalf/pull/99) (`084e1cd`), [`website#683`](https://github.com/Colorado-Startups/website/pull/683) (`246ad808`) |
| 3 | First founder OAuth login & tier session | Completed GitHub OAuth callback setting `HttpOnly; Secure; SameSite=Lax` cookie and expected tier | Owner / Ops | **Open** | [guild-private#8](https://github.com/Colorado-Startups/guild-private/issues/8) |
| 4 | Waitlist admission handoff | Authorized synthetic waitlist entry checked through `docs/runbooks/waitlist-admission.md` | Owner / Ops | **Open** | [guild-private#8](https://github.com/Colorado-Startups/guild-private/issues/8) |
| 5 | Human-only moderation queue active | Authorized synthetic flag created via `POST /api/flags` and resolved by a human steward per `docs/runbooks/moderation.md` | Owner / Ops | **Open** | [guild-private#8](https://github.com/Colorado-Startups/guild-private/issues/8) |
| 6 | Zero deploy blockers | Clean-checkout declared/verified Wrangler executable resolving `npm run deploy` without global install assumptions | Engineering | **Open** | [guild#16](https://github.com/Colorado-Startups/guild/issues/16) |
| 7 | Explicit owner sign-off to restore `/` mount | Owner approves mounting `<FounderLevels />` back on `coloradostartups.org/` (`website/site/src/pages/index.astro`) while keeping `/founders/` intact | Owner | **Open** (waits on Gates 3 to 6) | Board `#34` / Board `#13` |

## Cross-Links

- Clean-checkout deploy blocker (do not duplicate): [Colorado-Startups/guild#16](https://github.com/Colorado-Startups/guild/issues/16)
- Live OAuth, waitlist admission, and moderation validation (keep open until live evidence passes): [Colorado-Startups/guild-private#8](https://github.com/Colorado-Startups/guild-private/issues/8)
- Public engine: [Colorado-Startups/guildalf](https://github.com/Colorado-Startups/guildalf)
