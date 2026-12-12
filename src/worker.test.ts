import assert from 'node:assert/strict';
import test from 'node:test';
import { CANONICAL_GUILD_ORIGIN, resolveLegacyRedirect } from './redirect.ts';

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
