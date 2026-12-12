import assert from 'node:assert/strict';
import test from 'node:test';
import { CANONICAL_GUILD_ORIGIN, resolveLegacyRedirect } from './redirect.ts';

test('legacy community.coloradostartups.org GET/HEAD returns 301 preserving path and query', () => {
  const req = new Request('https://community.coloradostartups.org/halls?category=region', { method: 'GET' });
  const res = resolveLegacyRedirect(req);
  assert.ok(res);
  assert.equal(res.status, 301);
  assert.equal(res.headers.get('location'), `${CANONICAL_GUILD_ORIGIN}/halls?category=region`);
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
