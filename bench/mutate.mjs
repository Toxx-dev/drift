#!/usr/bin/env node
// bench/mutate.mjs — the self-test's own test.
//
// A self-test is only worth what it catches. So the bench injects one plausible bug at a time into
// a COPY of the tool and checks that its `--self-test` goes red. A mutation whose target has moved
// is a STALE line and fails as loudly as a missed one — a bench that silently skips is the false
// green this file exists to catch.
//
// The bugs are all one edit to the shipped source: a boundary moved, a comparison inverted, a guard
// removed. Each has a fixture in the tool's own self-test that sits on the boundary it moves.
//
//   node bench/mutate.mjs
//
// exit 0 every mutation caught · 1 a mutation was missed, or its target moved in the source

import fs from 'node:fs';
import path from 'node:path';
import os from 'node:os';
import { fileURLToPath } from 'node:url';
import { execFileSync } from 'node:child_process';

const root = path.join(path.dirname(fileURLToPath(import.meta.url)), '..');
const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'drift-mutate-'));

const mutations = [
  ['user lines stop being speech', "if (role !== 'assistant' && role !== 'user') continue;", "if (role !== 'assistant') continue;"],
  ['the close window moves from <=20 to <20', 'gaps.filter((g) => g <= 20).length', 'gaps.filter((g) => g < 20).length'],
  ['the onset loses its division by session length', 'firstDup / Math.max(1, bi)', 'firstDup'],
  ['the norm stops lowercasing', 'const norm = (s) => String(s).toLowerCase()', 'const norm = (s) => String(s)'],
  ['the size unit flips when ANY session carries ctx', 'rows.every((r) => r.ctx > 0)', 'rows.some((r) => r.ctx > 0)'],
  ['closePct pinned to 0', 'closePct: gaps.length ? (100 * gaps.filter((g) => g <= 20).length) / gaps.length : 0,', 'closePct: 0,'],
  ['the sentence floor off by one (< -> <=)', 'if (n.length < minChars) continue;', 'if (n.length <= minChars) continue;'],
  ['the exclusion matches anywhere instead of the prefix', 'cfg.exclude.some((x) => path.basename(file).startsWith(x))', 'cfg.exclude.some((x) => path.basename(file).includes(x))'],
];

let caught = 0, missed = 0, stale = 0;
for (const [label, find, repl] of mutations) {
  const source = fs.readFileSync(path.join(root, 'drift.mjs'), 'utf8');
  const occurrences = source.split(find).length - 1;
  if (occurrences !== 1) {
    stale++;
    console.log(`STALE   ${label}\n        the target occurs ${occurrences} time(s) in the source, not once`);
    continue;
  }
  const copy = path.join(dir, 'drift.mjs');
  fs.writeFileSync(copy, source.replace(find, repl));
  let code = 0;
  try {
    execFileSync(process.execPath, [copy, '--self-test'], { encoding: 'utf8', stdio: ['ignore', 'pipe', 'pipe'] });
  } catch (e) {
    code = typeof e.status === 'number' ? e.status : 1;
  }
  if (code) { caught++; console.log(`CAUGHT  ${label}`); }
  else { missed++; console.log(`MISSED  ${label}`); }
}

fs.rmSync(dir, { recursive: true, force: true });
console.log(`\nbench: ${mutations.length} mutations · ${caught} caught · ${missed} missed · 0 not applicable on this filesystem · ${stale} stale`);
process.exit(missed || stale ? 1 : 0);
