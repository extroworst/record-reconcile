# Record Reconcile

[![Test](https://github.com/extroworst/record-reconcile/actions/workflows/test.yml/badge.svg)](https://github.com/extroworst/record-reconcile/actions/workflows/test.yml) [![License: MIT](https://img.shields.io/badge/License-MIT-blue.svg)](LICENSE)

**Find out what changed between two JSON Lines (JSONL) exports.**

Record Reconcile is a small, dependency-free Node.js utility for comparing structured records by a stable identifier. It reports added, removed and changed records, plus the count that stayed unchanged, in machine-readable JSON.

## Quick start

Requires Node.js 22 or later. No dependency installation is needed.

```sh
git clone https://github.com/extroworst/record-reconcile.git
cd record-reconcile
node cli.js examples/before.jsonl examples/after.jsonl
```

### Example: compare inventory snapshots

| Record | Before | After | Result |
| --- | --- | --- | --- |
| 101 — Notebook | stock: 8 | stock: 4 | Changed |
| 102 — Pencil | stock: 20 | — | Removed |
| 103 — Eraser | stock: 12 | stock: 12 | Unchanged |
| 104 — Ruler | — | stock: 6 | Added |

The command prints this JSON report:

```json
{
  "added": [{"id": 104, "product": "Ruler", "stock": 6}],
  "removed": [{"id": 102, "product": "Pencil", "stock": 20}],
  "changed": [
    {
      "key": 101,
      "before": {"id": 101, "product": "Notebook", "stock": 8},
      "after": {"id": 101, "product": "Notebook", "stock": 4}
    }
  ],
  "unchanged": 1
}
```

## Use the CLI

```sh
node cli.js --help
node cli.js --key sku before.jsonl after.jsonl
node cli.js --check examples/before.jsonl examples/after.jsonl
```

Each input is a JSONL file containing one JSON object per line. The default key is `id`; use `--key FIELD` for a different top-level field. The key must be a nonempty string or a finite number and unique within each snapshot.

| Exit code | Meaning |
| --- | --- |
| 0 | Report generated; with `--check`, no differences found |
| 1 | Differences found with `--check` |
| 2 | Invalid input or CLI error |

The report goes to standard output; errors go to standard error. Use `--check` in CI to flag unexpected data drift.

## Use the JavaScript API

```js
import { reconcile } from './index.js';

const report = reconcile(
  [{ sku: 'A5', stock: 8 }],
  [{ sku: 'A5', stock: 4 }],
  { keyField: 'sku' },
);

console.log(report.changed[0]);
// { key: 'A5', before: { sku: 'A5', stock: 8 }, after: { sku: 'A5', stock: 4 } }
```

## Where it helps

- Audit inventory snapshots and periodic exports.
- Check whether a database migration changed unexpected records.
- Compare data fixtures or pipeline outputs in automated checks.

## Design and limitations

Each export is indexed by key with a `Map`, so key-indexing work scales linearly in the number of records; structural comparison adds the cost of examining record contents. Object field order is ignored; array order matters. Duplicate keys are rejected because they make reconciliation ambiguous. Numeric and string keys are distinct.

Both snapshots and the resulting report are held in memory. The tool compares records, not individual database fields in a live database, and does not mutate either file.

## Tests and contributing

```sh
node --test
```

The suite covers nested changes, custom and duplicate keys, malformed data, and CLI exit codes. The GitHub Actions workflow runs tests on Node.js 22 and 24.

Found a use case, bug or edge case? Open an issue with a small example that contains no sensitive data.

Released under the [MIT license](LICENSE). This is an AI-assisted portfolio project.
