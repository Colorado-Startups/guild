# Security Policy

Report suspected vulnerabilities privately via [GitHub Private Vulnerability Reporting](https://github.com/Colorado-Startups/guild/security/advisories/new).

| Rule | Enforcement |
|---|---|
| Zero secrets in git | `SESSION_SECRET`, OAuth, and webhook secrets live solely in `wrangler secret put` |
| Zero PII in public repo | `tools/pii-guard.ts` blocks personal emails, tokens, and private paths in CI |
| Private founder revenue/funding | `private_metric_usd` stays server-only in Cloudflare D1 and never appears publicly |
