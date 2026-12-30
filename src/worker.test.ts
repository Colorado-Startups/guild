import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import { mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import test from 'node:test';
import { CANONICAL_GUILD_ORIGIN, resolveLegacyRedirect } from './redirect.ts';
import { buildHalls, ROOT as GUILD_ROOT } from '../scripts/build-halls.mjs';
import { scanContent } from '../tools/pii-guard.ts';

test('legacy community.coloradostartups.org GET/HEAD returns 301 preserving path and query', () => {
  for (const method of ['GET', 'HEAD'] as const) {
    const req = new Request('https://community.coloradostartups.org/halls?category=region', { method });
    const res = resolveLegacyRedirect(req);
    assert.ok(res);
    assert.equal(res.status, 301);
    assert.equal(res.headers.get('location'), `${CANONICAL_GUILD_ORIGIN}/halls?category=region`);
    assert.equal(res.headers.get('cache-control'), 'public, max-age=3600');
  }
});

test('protocol-relative and backslash redirect paths stay on guild.coloradostartups.org', () => {
  for (const raw of [
    'https://community.coloradostartups.org//evil.com/path?x=1',
    'https://community.coloradostartups.org///evil.com',
  ]) {
    const res = resolveLegacyRedirect(new Request(raw, { method: 'GET' }));
    assert.ok(res);
    assert.equal(res.status, 301);
    const location = res.headers.get('location') || '';
    assert.ok(location.startsWith(`${CANONICAL_GUILD_ORIGIN}/`), `Expected guild origin, got: ${location}`);
  }
  const backslashReq = new Request('https://community.coloradostartups.org/%5Cevil.com/path?x=1', { method: 'GET' });
  const backslashRes = resolveLegacyRedirect(backslashReq);
  assert.ok(backslashRes);
  assert.equal(backslashRes.headers.get('location'), `${CANONICAL_GUILD_ORIGIN}/%5Cevil.com/path?x=1`);
});

test('legacy community.coloradostartups.org POST preserves method via 308 permanent redirect', () => {
  const req = new Request('https://community.coloradostartups.org/mcp', { method: 'POST', body: '{}' });
  const res = resolveLegacyRedirect(req);
  assert.ok(res);
  assert.equal(res.status, 308);
  assert.equal(res.headers.get('location'), `${CANONICAL_GUILD_ORIGIN}/mcp`);
});

test('canonical guild.coloradostartups.org passes through without redirect', () => {
  const req = new Request('https://guild.coloradostartups.org/trophies', { method: 'GET' });
  assert.equal(resolveLegacyRedirect(req), null);
});

test('legacy Decision 152 hall slugs redirect in a single hop on both hosts preserving subpath and query', () => {
  const legacyPairs: Array<[string, string]> = [
    ['space-peak', 'fluxon-ridge'],
    ['fusion-canyon', 'plasma-prairie'],
    ['genome-basin', 'neuron-basin'],
    ['aero-plateau', 'graviton-upland'],
    ['therma-caldera', 'therma-mesa'],
    ['helios-mesa', 'zeolite-plateau'],
  ];
  for (const [oldSlug, newSlug] of legacyPairs) {
    for (const host of ['guild.coloradostartups.org', 'community.coloradostartups.org']) {
      for (const suffix of ['', '/', '/topics?sort=new']) {
        const getRes = resolveLegacyRedirect(
          new Request(`https://${host}/halls/${oldSlug}${suffix}`, { method: 'GET' }),
        );
        assert.ok(getRes, `${host}/halls/${oldSlug}${suffix}`);
        assert.equal(getRes.status, 301);
        assert.equal(getRes.headers.get('location'), `${CANONICAL_GUILD_ORIGIN}/halls/${newSlug}${suffix}`);
      }
      const postRes = resolveLegacyRedirect(
        new Request(`https://${host}/halls/${oldSlug}/topics?x=1`, { method: 'POST', body: '{}' }),
      );
      assert.ok(postRes, `${host}/halls/${oldSlug}`);
      assert.equal(postRes.status, 308);
      assert.equal(postRes.headers.get('location'), `${CANONICAL_GUILD_ORIGIN}/halls/${newSlug}/topics?x=1`);
    }
  }
  // Canonical restored/renamed slugs and prefix lookalikes must not rewrite.
  assert.equal(resolveLegacyRedirect(new Request('https://guild.coloradostartups.org/halls/therma-mesa')), null);
  assert.equal(resolveLegacyRedirect(new Request('https://guild.coloradostartups.org/halls/fluxon-ridge')), null);
  assert.equal(resolveLegacyRedirect(new Request('https://guild.coloradostartups.org/halls/space-peak-extra')), null);
});

test('buildHalls generates zero-PII dist/halls.json with 6 tiers and 7 canonical regions', () => {
  const dir = mkdtempSync(join(tmpdir(), 'guild-halls-'));
  try {
    writeFileSync(join(dir, 'guild.config.yaml'), readFileSync(join(GUILD_ROOT, 'guild.config.yaml'), 'utf8'));
    const payload = buildHalls(dir);
    assert.equal(payload.tiers.length, 6);
    assert.equal(payload.halls.length, 15);
    const regions = payload.halls.filter((h) => h.category === 'region');
    assert.equal(regions.length, 7);
    assert.deepEqual(
      regions.map((r) => r.slug),
      [
        'photon-mountain',
        'fluxon-ridge',
        'plasma-prairie',
        'neuron-basin',
        'graviton-upland',
        'therma-mesa',
        'zeolite-plateau',
      ],
    );
    for (const legacySlug of [
      'space-peak',
      'fusion-canyon',
      'genome-basin',
      'aero-plateau',
      'therma-caldera',
      'helios-mesa',
    ]) {
      assert.equal(regions.some((r) => r.slug === legacySlug), false, `Legacy slug leaked: ${legacySlug}`);
    }
    for (const hall of payload.halls) {
      assert.ok(hall.slug && !hall.slug.includes('undefined'), hall.slug);
      assert.ok(hall.title && !hall.title.includes('undefined'), hall.title);
      assert.ok(hall.url.startsWith('https://guild.coloradostartups.org/halls/') && !hall.url.includes('undefined'), hall.url);
    }
    const raw = readFileSync(join(dir, 'dist/halls.json'), 'utf8');
    const html = readFileSync(join(dir, 'dist/index.html'), 'utf8');
    assert.deepEqual(scanContent('dist/halls.json', raw), []);
    assert.deepEqual(scanContent('dist/index.html', html), []);

    // Inline # comments, quoted commas, and custom list sections must parse safely.
    const commentDir = mkdtempSync(join(tmpdir(), 'guild-comments-'));
    try {
      writeFileSync(
        join(commentDir, 'guild.config.yaml'),
        [
          'community_name: Founder\'s Guild # inline comment',
          'primary_domain: # blank commented scalar should fall back cleanly',
          'co_brand_line:',
          'tiers:',
          "  - { code: L0, name: Founder's Trail, hall: l0-trailhead, band: '$0 to $10K' } # inline tier note",
          "  - { code: L1, name: 'Founder''s Trail #1, Head', hall: l1-basecamp, band: '$10K to $100K' }",
          "  - { code: L2, name: Foothills:- '26, hall: l2-foothills, band: '$100K to $1M' }",
          'regions:',
          '  - photon-mountain # region note',
          'adventures:',
          '  - "Demo Rally #2" # public label',
        ].join('\n'),
      );
      const customPayload = buildHalls(commentDir);
      assert.equal(customPayload.community_name, "Founder's Guild");
      assert.equal(customPayload.co_brand_line, undefined);
      assert.equal(customPayload.halls[0]?.title, "Level 0 Founder's Trail ($0 to $10K)");
      assert.equal(customPayload.halls[0]?.slug, 'l0-trailhead');
      assert.equal(customPayload.halls[1]?.title, "Level 1 Founder's Trail #1, Head ($10K to $100K)");
      assert.equal(customPayload.halls[2]?.title, "Level 2 Foothills:- '26 ($100K to $1M)");
      assert.deepEqual(customPayload.adventures, ['Demo Rally #2']);
      assert.equal(customPayload.primary_domain, 'guild.coloradostartups.org');
      assert.equal(customPayload.site_url, 'https://guild.coloradostartups.org');
    } finally {
      rmSync(commentDir, { recursive: true, force: true });
    }
  } finally {
    rmSync(dir, { recursive: true, force: true });
  }
});

test('upstream bump starts from reviewed main and uses the same pull request base', () => {
  const workflow = readFileSync(join(GUILD_ROOT, '.github/workflows/bump.yml'), 'utf8');
  for (const required of ["if: github.ref == 'refs/heads/main'", 'ref: refs/heads/main', 'gh pr create --base main --draft']) {
    assert.ok(workflow.includes(required), `Missing bump isolation: ${required}`);
  }
});

test('legacy redirects preserve ?level=&track= referral queries across /, /tiers, and legacy halls', () => {
  const cases: Array<[string, string]> = [
    [
      'https://community.coloradostartups.org/?level=L3&track=capital',
      `${CANONICAL_GUILD_ORIGIN}/?level=L3&track=capital`,
    ],
    [
      'https://community.coloradostartups.org/tiers?level=L3&track=capital',
      `${CANONICAL_GUILD_ORIGIN}/tiers?level=L3&track=capital`,
    ],
    [
      'https://community.coloradostartups.org/tiers?level=L2&track=revenue_led',
      `${CANONICAL_GUILD_ORIGIN}/tiers?level=L2&track=revenue_led`,
    ],
    [
      'https://community.coloradostartups.org/halls/space-peak?level=L3&track=capital',
      `${CANONICAL_GUILD_ORIGIN}/halls/fluxon-ridge?level=L3&track=capital`,
    ],
  ];
  for (const [input, expected] of cases) {
    const res = resolveLegacyRedirect(new Request(input, { method: 'GET' }));
    assert.ok(res, `Expected redirect for ${input}`);
    assert.equal(res.status, 301);
    assert.equal(res.headers.get('location'), expected);
  }
});

test('wrangler.jsonc isolates Guild D1, R2, routes, and email subdomain from coloradostartups.org', () => {
  const raw = readFileSync(join(GUILD_ROOT, 'wrangler.jsonc'), 'utf8');
  const stripped = raw.replace(/^\s*\/\/.*$/gm, '');
  const config = JSON.parse(stripped) as {
    routes?: Array<{ pattern: string; custom_domain?: boolean }>;
    d1_databases?: Array<{ database_name: string; database_id: string }>;
    r2_buckets?: Array<{ bucket_name: string }>;
    vars?: Record<string, string>;
  };
  const db = config.d1_databases?.[0];
  assert.equal(db?.database_name, 'guildalf-db');
  assert.notEqual(db?.database_id, '7aa9f992-c819-49db-9fc1-341fbb6b0e33');
  assert.notEqual(db?.database_id, '8f32e27e-e1a2-4bf3-8704-d3e48096d9cb');
  assert.equal(config.r2_buckets?.[0]?.bucket_name, 'guildalf-media');
  const patterns = (config.routes ?? []).map((r) => r.pattern);
  assert.deepEqual(patterns, ['guild.coloradostartups.org', 'community.coloradostartups.org']);
  assert.equal(patterns.includes('coloradostartups.org'), false);
  assert.equal(patterns.some((p) => p.includes('*')), false);
  assert.equal(config.vars?.SITE_URL, CANONICAL_GUILD_ORIGIN);
  assert.equal(config.vars?.MAIN_SITE_URL, 'https://coloradostartups.org');
  assert.equal(config.vars?.INBOUND_EMAIL_DOMAIN, 'guild.coloradostartups.org');
});

test('founders handoff and readiness gate doc exists and passes PII & prose hygiene guard', () => {
  const docPath = 'docs/founders-handoff-and-readiness.md';
  const doc = readFileSync(join(GUILD_ROOT, docPath), 'utf8');
  assert.deepEqual(scanContent(docPath, doc), []);
  assert.equal(doc.includes('\u2014'), false, 'em dash found');
  assert.equal(doc.includes(' \u2013 '), false, 'spaced en dash found');
  assert.match(doc, /Colorado-Startups\/guild#16|guild#16/);
  assert.match(doc, /Colorado-Startups\/guild-private#8|guild-private#8/);
  assert.match(doc, /\?level=&track=/);
});

test('wrangler.jsonc enables webcrypto_modern_algorithms and keeps Webseidon SSO issuer isolated from Guild host', () => {
  const raw = readFileSync(join(GUILD_ROOT, 'wrangler.jsonc'), 'utf8');
  const stripped = raw.replace(/^\s*\/\/.*$/gm, '');
  const config = JSON.parse(stripped) as {
    compatibility_flags?: string[];
    vars?: Record<string, string>;
  };
  assert.ok(config.compatibility_flags?.includes('webcrypto_modern_algorithms'));
  assert.equal(config.vars?.SITE_URL, CANONICAL_GUILD_ORIGIN);
  assert.equal(config.vars?.WEBSEIDON_SSO_ISSUER, 'https://coloradostartups.org');
  assert.notEqual(config.vars?.WEBSEIDON_SSO_ISSUER, config.vars?.SITE_URL);
  assert.equal(config.vars?.WEBSEIDON_SSO_AUDIENCE, 'guildalf');
  assert.equal(raw.includes('PQ_SIGNING_SEED_V2":'), false);
  assert.equal(raw.includes('PQ_KEM_PRIVATE_SEED_V1":'), false);
  assert.equal(raw.includes('PASSWORD_PEPPER":'), false);
});

const wikiWorkflow = readFileSync(join(GUILD_ROOT, '.github/workflows/wiki.yml'), 'utf8');

test('wiki publishes current reviewed main and reports the checked-out source SHA', () => {
  assert.match(wikiWorkflow, /if: github\.ref == 'refs\/heads\/main'/);
  assert.match(wikiWorkflow, /ref: refs\/heads\/main/);
  assert.match(wikiWorkflow, /source_sha="\$\(git rev-parse HEAD\)"/);
  assert.match(wikiWorkflow, /SOURCE_SHA: \$\{\{ steps\.source\.outputs\.sha \}\}/);
  assert.doesNotMatch(wikiWorkflow, /\$GITHUB_SHA/);
});

test('wiki refuses missing Home or live-only pages without deleting content or persisting credentials', () => {
  assert.match(wikiWorkflow, /if \[ ! -f "\$src\/Home\.md" \]; then/);
  assert.match(wikiWorkflow, /git ls-files -z/);
  assert.match(wikiWorkflow, /if \[ ! -f "\$src\/\$page" \]; then/);
  assert.doesNotMatch(wikiWorkflow, /git rm|rm -rf/);
  assert.ok(wikiWorkflow.indexOf('git ls-files -z') < wikiWorkflow.indexOf('cp -R'));
  assert.match(wikiWorkflow, /persist-credentials: false/);
});

for (const { pages, expected } of [
  { pages: ['Home.md', 'Agent-Handoff.md', 'Architecture.md', '_Sidebar.md'], expected: 0 },
  { pages: ['Home.md', 'Live-only.md'], expected: 1 },
  { pages: ['Home.md', 'Live only\npage.md'], expected: 1 },
]) {
  test(`wiki guard handles NUL-delimited page list ${JSON.stringify(pages)}`, () => {
    const start = wikiWorkflow.indexOf('git ls-files -z');
    const end = wikiWorkflow.indexOf('cp -R');
    assert.ok(start >= 0 && end > start);
    const guard = wikiWorkflow.slice(start, end);
    const args = pages.map((page) => `'${page.replaceAll("'", "'\\''")}'`).join(' ');
    const result = spawnSync('bash', ['-c', `set -euo pipefail\ngit() { printf '%s\\0' ${args}; }\n${guard}\nprintf 'publish-ready'`], {
      encoding: 'utf8',
      env: { PATH: process.env.PATH ?? '', src: join(GUILD_ROOT, 'docs/wiki') },
    });
    assert.equal(result.status, expected, result.stderr);
    assert.equal(result.stdout.includes('publish-ready'), expected === 0);
  });
}
