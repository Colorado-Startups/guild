#!/usr/bin/env node
import { execFileSync } from 'node:child_process';
import { existsSync, mkdirSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = dirname(fileURLToPath(import.meta.url));
const ROOT = resolve(__dirname, '..');
const LOCK_PATH = join(ROOT, 'product.lock');
const UPSTREAM_DIR = join(ROOT, '.upstream');
const READY_PATH = join(UPSTREAM_DIR, '.synced-commit');

const lock = JSON.parse(readFileSync(LOCK_PATH, 'utf8'));
if (lock.schema !== 'colorado-startups.product-lock/v1') {
  throw new Error(`Unexpected schema in product.lock: ${lock.schema}`);
}
if (lock.repo !== 'Colorado-Startups/guildalf') {
  throw new Error(`Unexpected upstream repository in product.lock: ${lock.repo}`);
}
if (!/^[0-9a-f]{40}$/.test(String(lock.commit || ''))) {
  throw new Error(`product.lock commit must be a 40-char lowercase hex SHA, got: ${lock.commit}`);
}

const repoUrl = `https://github.com/${lock.repo}.git`;
const currentCommit = existsSync(READY_PATH) ? readFileSync(READY_PATH, 'utf8').trim() : '';

if (currentCommit !== lock.commit || !existsSync(join(UPSTREAM_DIR, 'worker', 'src', 'index.ts'))) {
  rmSync(UPSTREAM_DIR, { recursive: true, force: true });
  mkdirSync(UPSTREAM_DIR, { recursive: true });
  execFileSync('git', ['init'], { cwd: UPSTREAM_DIR, stdio: 'inherit' });
  execFileSync('git', ['remote', 'add', 'origin', repoUrl], { cwd: UPSTREAM_DIR, stdio: 'inherit' });
  execFileSync('git', ['fetch', '--depth', '1', 'origin', lock.commit], { cwd: UPSTREAM_DIR, stdio: 'inherit' });
  execFileSync('git', ['checkout', '--detach', 'FETCH_HEAD'], { cwd: UPSTREAM_DIR, stdio: 'inherit' });

  const resolvedHead = execFileSync('git', ['rev-parse', 'HEAD'], { cwd: UPSTREAM_DIR, encoding: 'utf8' }).trim();
  if (resolvedHead !== lock.commit) {
    throw new Error(`Checked out ${resolvedHead}, expected ${lock.commit}`);
  }

  execFileSync('npm', ['ci', '--ignore-scripts', '--omit=dev', '--prefix', join(UPSTREAM_DIR, 'worker')], {
    cwd: ROOT,
    stdio: 'inherit',
  });
  writeFileSync(READY_PATH, `${lock.commit}\n`, 'utf8');
}

console.log(`Synced ${lock.repo}@${lock.commit}`);
