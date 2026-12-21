import { isDeepStrictEqual } from 'node:util';

export function parseJsonLines(text, source = 'input') {
  return text.split(/\r?\n/).flatMap((line, index) => {
    if (!line.trim()) return [];
    try {
      return [JSON.parse(line)];
    } catch (error) {
      throw new SyntaxError(`${source}:${index + 1}: ${error.message}`, { cause: error });
    }
  });
}

function indexRecords(records, keyField, source) {
  const index = new Map();
  for (const [position, record] of records.entries()) {
    const validRecord = record !== null && typeof record === 'object' && !Array.isArray(record);
    const key = validRecord && Object.hasOwn(record, keyField) ? record[keyField] : undefined;
    if (!(typeof key === 'string' && key.length > 0) && !Number.isFinite(key)) {
      throw new TypeError(`${source} record ${position + 1}: expected a nonempty string or finite number in "${keyField}"`);
    }
    if (index.has(key)) {
      throw new Error(`${source} record ${position + 1}: duplicate key ${JSON.stringify(key)}`);
    }
    index.set(key, record);
  }
  return index;
}

export function reconcile(before, after, { keyField = 'id' } = {}) {
  const previous = indexRecords(before, keyField, 'before');
  const current = indexRecords(after, keyField, 'after');
  const result = { added: [], removed: [], changed: [], unchanged: 0 };

  for (const [key, record] of current) {
    if (!previous.has(key)) {
      result.added.push(record);
    } else if (isDeepStrictEqual(previous.get(key), record)) {
      result.unchanged++;
    } else {
      result.changed.push({ key, before: previous.get(key), after: record });
    }
  }
  for (const [key, record] of previous) {
    if (!current.has(key)) result.removed.push(record);
  }
  return result;
}
