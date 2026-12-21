#!/usr/bin/env node
import { readFile } from 'node:fs/promises';
import { parseArgs } from 'node:util';
import { parseJsonLines, reconcile } from './index.js';

const usage = 'Usage: record-reconcile [--key FIELD] [--check] BEFORE.jsonl AFTER.jsonl';

try {
  const { values, positionals } = parseArgs({
    options: { key: { type: 'string', default: 'id' }, check: { type: 'boolean' }, help: { type: 'boolean' } },
    allowPositionals: true,
  });
  if (values.help) {
    console.log(usage);
  } else {
    if (positionals.length !== 2 || !values.key) throw new Error(usage);
    const [before, after] = await Promise.all(positionals.map(async (path) =>
      parseJsonLines(await readFile(path, 'utf8'), path)));
    const report = reconcile(before, after, { keyField: values.key });
    console.log(JSON.stringify(report, null, 2));
    if (values.check && (report.added.length || report.removed.length || report.changed.length)) {
      process.exitCode = 1;
    }
  }
} catch (error) {
  console.error(error.message);
  process.exitCode = 2;
}
