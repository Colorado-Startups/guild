import { readdirSync, readFileSync, statSync } from 'node:fs';
import { join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const SKIP_DIRS = new Set(['.git', 'node_modules', '.wrangler', 'dist']);
const ALLOWED_EMAIL_SUFFIXES = ['@users.noreply.github.com', '@example.org', '@example.com'];

export function scanContent(filePath: string, text: string): string[] {
  const failures: string[] = [];
  if (/\u2014/.test(text)) {
    failures.push(`${filePath}: contains forbidden em dash`);
  }
  if (/ \u2013 /.test(text)) {
    failures.push(`${filePath}: contains forbidden spaced en dash`);
  }
  if (/-----BEGIN [A-Z ]*PRIVATE KEY-----/.test(text)) {
    failures.push(`${filePath}: contains private key header`);
  }
  if (/\b(ghp|gho|ghu|ghs)_[A-Za-z0-9]{20,}\b/.test(text) || /\bsk-[A-Za-z0-9]{20,}\b/.test(text)) {
    failures.push(`${filePath}: contains token literal`);
  }
  const emailMatches = text.match(/[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\.[A-Za-z]{2,}/g) ?? [];
  for (const email of emailMatches) {
    const lower = email.toLowerCase();
    if (!ALLOWED_EMAIL_SUFFIXES.some((s) => lower.endsWith(s))) {
      failures.push(`${filePath}: contains non-noreply email (${lower})`);
    }
  }
  return failures;
}

export function scanDirectory(rootDir: string): string[] {
  const failures: string[] = [];
  function walk(dir: string): void {
    for (const entry of readdirSync(dir)) {
      if (SKIP_DIRS.has(entry)) continue;
      const full = join(dir, entry);
      const st = statSync(full);
      if (st.isDirectory()) {
        walk(full);
      } else {
        // Skip unit test fixture strings inside tools/pii-guard.test.ts.
        if (full.endsWith('pii-guard.test.ts')) continue;
        failures.push(...scanContent(full, readFileSync(full, 'utf8')));
      }
    }
  }
  walk(rootDir);
  return failures;
}

if (process.argv[1] && resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  const findings = scanDirectory('.');
  if (findings.length > 0) {
    console.error('PII & hygiene guard failed:\n' + findings.join('\n'));
    process.exit(1);
  }
  console.log('PII & hygiene guard passed.');
}
