/**
 * The data this report ships, read by `npm run data` from files in data/source/.
 * Each dataset names exactly the columns the report needs: nothing else from the source file
 * reaches the HTML. See AGENTS.md → Data for the full workflow and an example.
 */
import type { DatasetJob } from './lib/data/dataset.ts';

export const datasets: readonly DatasetJob[] = [];
