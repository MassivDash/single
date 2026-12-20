/**
 * `npm run data` (CLI wiring only; logic lives in lib/data/).
 * Imports every dataset in scripts/datasets.ts and writes src/data/<name>.generated.json.
 */
import { readFile, writeFile } from 'node:fs/promises';
import { readSheet } from 'read-excel-file/node';
import { datasets } from './datasets.ts';
import { formatSummary, type Readers } from './lib/data/dataset.ts';

const read: Readers = {
  xlsx: (path, sheet) => readSheet(path, sheet ?? 1),
  text: (path) => readFile(path, 'utf8'),
};

if (datasets.length === 0)
  console.warn('No datasets in scripts/datasets.ts yet. See AGENTS.md → Data.');
try {
  for (const dataset of datasets) {
    const { data, summary } = await dataset.run(read);
    const json = JSON.stringify(data);
    await writeFile(summary.output, `${json}\n`);
    console.warn(formatSummary(summary, Buffer.byteLength(json)));
  }
} catch (error) {
  console.error(`✖ ${error instanceof Error ? error.message : String(error)}`);
  process.exitCode = 1;
}
