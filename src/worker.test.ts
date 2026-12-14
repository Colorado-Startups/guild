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
    const raw = readFileSync(join(dir, 'dist/halls.json'), 'utf8');
    assert.deepEqual(scanContent('dist/halls.json', raw), []);
  } finally {
    rmSync(dir, { recursive: true, force: true });
  }
});
