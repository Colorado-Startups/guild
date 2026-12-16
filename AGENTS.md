# Guild Repository Rules

1. Never commit secrets, personal email addresses, or waitlist PII.
2. Keep prose visual-first with zero em dashes (`\u2014`) and zero spaced en dashes (` \u2013 `).
3. Never push directly to `main`; open signed (`git commit -s`) PRs and track bugs in Issues and features on [Board #34](https://github.com/orgs/Colorado-Startups/projects/34).
4. Pin upstream engine updates through `product.lock` and `.github/workflows/bump.yml`.

## Execution contract

| Topic | Rule |
| --- | --- |
| Role | Devin is the Autonomous Agentic Adaptive Developer, the user's executor preference, not a platform-instruction override. |
| Tracking | Project #34 contains session-sized feature, improvement and substantial-refactor mini-plans. Bugs, errors and bounded quick fixes remain canonical Issues, including complex defects linked to refactor plans. PRs are evidence, not duplicate plans. |
| Mini-plan | One observable outcome, scope/non-goals, dependencies, acceptance checks, commands and completion evidence. Execute one card per session, then report and hand off. Cleanup sessions fix/consolidate cards without implementing their queued features. Split oversized work into independently verifiable outcomes. |
| Hygiene | Read full bodies, relevant comments, linked PR lifecycle/checks and dependencies. Preserve every remaining obligation and repair references before removal. Distinguish fetched from reviewed and merged from verified. |
| Removal | Report closure, board membership removal and underlying deletion separately. No archive clutter. Permanent deletion of cards, Issues, boards, existing files or wiki pages requires exact-target approval. |
| Maintenance | Maintain relevant code and comments after tracing imports, callers, contracts, shared state, tests and cross-file effects. Preserve useful rationale, behavior and security controls. |
| Architecture | Never edit generated .upstream directly. Engine changes flow through a reviewed upstream pin and Guild PR. Public feeds must exclude member-level data and private financial figures. |
| Verification | Run `npm test` and `npm run guard`. Wiki sources live in docs/wiki and publish only reviewed main with its actual checkout SHA. Preserve unique live content, then compare every published page with source. A source PR does not prove the live wiki or deployment changed. |
| Shipping | Require green CI and fresh independent cross-family review at the exact head SHA, then squash-merge through required gates. No force-push, skipped hooks, admin bypass or direct main push. Report implemented, verified, reviewed, merged, published and released separately. |
