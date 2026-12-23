import assert from 'node:assert/strict';
import test from 'node:test';
import { fileURLToPath } from 'node:url';
import { scanContent, scanDirectory } from './pii-guard.ts';

test('scanContent detects emails and tokens', () => {
  assert.equal(scanContent('doc.md', ['person', 'gmail.com'].join('@')).length, 1);
  assert.equal(scanContent('doc.md', ['41898282+github-actions[bot]', 'gmail.com'].join('@')).length, 1);
  assert.equal(scanContent('doc.md', ['41898282+github-actions[bot]', 'users.noreply.github.com'].join('@')).length, 0);
  assert.equal(scanContent('doc.md', 'sk-' + 'abcdefghij1234567890abcd').length, 1);
});

test('repository passes PII and hygiene scan', () => {
  const root = fileURLToPath(new URL('..', import.meta.url));
  assert.deepEqual(scanDirectory(root), []);
});
