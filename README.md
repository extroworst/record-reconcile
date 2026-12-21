# Record Reconcile

Compare two JSON Lines exports by a stable key. The CLI reports new, removed, and edited records as JSON, so you can review changes or use the report in a CI job.

## Try it

Requires Node.js 22 or later. From the repository root:

```sh
node cli.js examples/before.jsonl examples/after.jsonl
node cli.js --check examples/before.jsonl examples/after.jsonl
node --test
```

The sample compares two inventory snapshots. Stock changes for product 101, product 102 disappears, product 104 appears, and product 103 stays the same. Add `--key sku` to use a different top-level field. The default is `id`.

| Exit code | Meaning |
| --- | --- |
| 0 | Report generated successfully |
| 1 | Differences found with `--check` |
| 2 | CLI or input error |

## JavaScript API

```js
import { reconcile } from './index.js';

const report = reconcile(
  [{ sku: 'A5', stock: 8 }],
  [{ sku: 'A5', stock: 4 }],
  { keyField: 'sku' },
);
console.log(report.changed[0]);
```

## Design

Each export is indexed by key in a `Map`. That keeps the number of key lookups linear in the number of records, plus the cost of comparing record contents. Object field order is ignored, while array order matters. Duplicate keys are rejected because they make it ambiguous which records to compare. Numeric and string keys are distinct.

The CLI reads both snapshots into memory. This keeps the implementation simple for exports that fit in RAM.
