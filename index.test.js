import { test } from 'node:test';
import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import { parseJsonLines, reconcile } from './index.js';

test('classifies additions, removals, nested edits, and unchanged records', () => {
  const before = [{ id: 1, meta: { a: 1, b: 2 } }, { id: 2, items: [1, 2] }, { id: 3 }];
  const after = [{ id: 1, meta: { b: 2, a: 1 } }, { id: 2, items: [2, 1] }, { id: 4 }];
  assert.deepEqual(reconcile(before, after), {
    added: [after[2]], removed: [before[2]],
    changed: [{ key: 2, before: before[1], after: after[1] }], unchanged: 1,
  });
});

test('supports custom keys and preserves numeric and string identity', () => {
  assert.equal(reconcile([{ sku: 0 }], [{ sku: '0' }], { keyField: 'sku' }).added.length, 1);
});

test('rejects malformed rows and duplicate keys', () => {
  assert.throws(() => parseJsonLines('{}\r\n\r\n{', 'fixture'), /fixture:3:/);
  assert.throws(() => reconcile([{ id: 1 }, { id: 1 }], []), /duplicate key 1/);
  assert.throws(() => reconcile([], [null]), /after record 1/);
});

test('CLI distinguishes drift from success and input errors', () => {
  const cli = (...args) => spawnSync(process.execPath, ['cli.js', ...args], { encoding: 'utf8' });
  const before = 'examples/before.jsonl';
  const result = cli('--check', before, 'examples/after.jsonl');
  assert.equal(result.status, 1);
  assert.equal(JSON.parse(result.stdout).changed[0].key, 101);
  assert.equal(cli('--check', before, before).status, 0);
  assert.equal(cli(before, 'missing.jsonl').status, 2);
});
