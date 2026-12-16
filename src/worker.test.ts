import assert from 'node:assert/strict';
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

test('buildHalls generates zero-PII dist/halls.json with 6 tiers and 6 canonical regions', () => {
  const dir = mkdtempSync(join(tmpdir(), 'guild-halls-'));
  try {
    writeFileSync(join(dir, 'guild.config.yaml'), readFileSync(join(GUILD_ROOT, 'guild.config.yaml'), 'utf8'));
    const payload = buildHalls(dir);
    assert.equal(payload.tiers.length, 6);
    assert.equal(payload.halls.length, 14);
    const regions = payload.halls.filter((h) => h.category === 'region');
    assert.equal(regions.length, 6);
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
      assert.equal(customPayload.halls[0]?.title, "L0 Founder's Trail ($0 to $10K)");
      assert.equal(customPayload.halls[0]?.slug, 'l0-trailhead');
      assert.equal(customPayload.halls[1]?.title, "L1 Founder's Trail #1, Head ($10K to $100K)");
      assert.equal(customPayload.halls[2]?.title, "L2 Foothills:- '26 ($100K to $1M)");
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
