/**
 * Turns a source file (Excel .xlsx, CSV or JSON) into the minimal, validated data a report ships.
 * Only the columns a dataset names are read: everything else in the source (other columns, sheets,
 * hidden personal data) never reaches the HTML file, where anyone could read it with "view source".
 * File reading is injected (Readers), so this module stays pure and testable.
 */
import { extname } from 'node:path';
import type { Column } from './columns.ts';
import { parseCsv } from './csv.ts';

export type Columns = Record<string, Column<unknown>>;
export type RowOf<C extends Columns> = { [K in keyof C]: ReturnType<C[K]['parse']> };
/** Reads a raw cell of the current row by its source header (before any parsing). */
export type Cell = (header: string) => unknown;

export interface Dataset<C extends Columns, Out> {
  /** kebab-case; the output is src/data/<name>.generated.json */
  name: string;
  /** The source file, normally in data/source/: .xlsx, .csv or .json */
  source: string;
  /** .xlsx only: sheet name or number (1 = first, the default). */
  sheet?: string | number;
  /** .xlsx and .csv: the row with the column headers, counting from 1 (default 1). */
  headerRow?: number;
  /** .json only: dotted path to the array of records, e.g. "data.items". */
  path?: string;
  /** Output field → source column. Only these columns are read. */
  columns: C;
  /** Drop rows by their raw cells (totals, subtotals, notes) before they are parsed. */
  keep?: (cell: Cell) => boolean;
  /** Aggregate or reshape before writing, so the file carries only what the report shows. */
  shape?: (rows: RowOf<C>[]) => Out;
}

/** What `npm run data` runs: datasets of any shape, behind one type. */
export interface DatasetJob {
  readonly name: string;
  run(read: Readers): Promise<{ data: unknown; summary: Summary }>;
}

/** The data a dataset writes, for typing the report's src/data module: `DataOf<typeof sales>`. */
export type DataOf<D> = D extends Dataset<infer _C extends Columns, infer Out> ? Out : never;

export const defineDataset = <C extends Columns, Out = RowOf<C>[]>(
  def: Dataset<C, Out>,
): Dataset<C, Out> & DatasetJob => ({
  ...def,
  run: (read) => importDataset(def, read),
});

export interface Readers {
  xlsx(path: string, sheet: string | number | undefined): Promise<unknown[][]>;
  text(path: string): Promise<string>;
}

export interface Summary {
  name: string;
  source: string;
  output: string;
  rowsRead: number;
  rowsKept: number;
  columnsUsed: string[];
  columnsDropped: string[];
}

interface Table {
  headers: string[];
  rows: { label: string; cell: Cell }[];
}

const MAX_PROBLEMS = 20;
const normalise = (header: string) => header.trim().replace(/\s+/g, ' ').toLowerCase();
const isBlank = (value: unknown) =>
  value === null || value === undefined || String(value).trim() === '';

function fromRows(rows: unknown[][], headerRow: number): Table {
  const headerCells = rows[headerRow - 1] ?? [];
  const headers = headerCells.map((h) => (isBlank(h) ? '' : String(h).trim()));
  if (!headers.some(Boolean))
    throw new Error(
      `no column headers in row ${headerRow}: set headerRow to the row with the headers`,
    );
  const byHeader = new Map<string, number[]>();
  headers.forEach((h, i) => {
    if (h) byHeader.set(normalise(h), [...(byHeader.get(normalise(h)) ?? []), i]);
  });
  return {
    headers: headers.filter(Boolean),
    rows: rows
      .map((cells, i) => ({ cells, number: i + 1 }))
      .slice(headerRow)
      .filter(({ cells }) => cells.some((c) => !isBlank(c)))
      .map(({ cells, number }) => ({
        label: `row ${number}`,
        cell: (header) => {
          const at = byHeader.get(normalise(header));
          if (!at) throw new Error(`column "${header}" not found`);
          if (at.length > 1) throw new Error(`column "${header}" appears ${at.length} times`);
          return cells[at[0] as number];
        },
      })),
  };
}

const isObject = (v: unknown): v is Record<string, unknown> =>
  typeof v === 'object' && v !== null && !Array.isArray(v);

function leaves(record: Record<string, unknown>, prefix = ''): [string, unknown][] {
  return Object.entries(record).flatMap(([key, value]) =>
    isObject(value)
      ? leaves(value, `${prefix}${key}.`)
      : [[`${prefix}${key}`, value] as [string, unknown]],
  );
}

function fromJson(text: string, path: string | undefined): Table {
  let found: unknown = JSON.parse(text);
  for (const key of path ? path.split('.') : []) found = isObject(found) ? found[key] : undefined;
  if (!Array.isArray(found) || !found.every(isObject))
    throw new Error(`expected an array of objects${path ? ` at "${path}"` : ''}`);
  const records = found.map((record) => new Map(leaves(record).map(([k, v]) => [normalise(k), v])));
  const headers = [...new Set(found.flatMap((record) => leaves(record).map(([k]) => k)))];
  const known = new Set(headers.map(normalise));
  return {
    headers,
    rows: records.map((values, i) => ({
      label: `item ${i + 1}`,
      cell: (header) => {
        if (!known.has(normalise(header))) throw new Error(`column "${header}" not found`);
        return values.get(normalise(header));
      },
    })),
  };
}

async function readTable(
  def: Pick<Dataset<Columns, unknown>, 'source' | 'sheet' | 'headerRow' | 'path'>,
  read: Readers,
): Promise<Table> {
  const ext = extname(def.source).toLowerCase();
  if (ext === '.xlsx') return fromRows(await read.xlsx(def.source, def.sheet), def.headerRow ?? 1);
  if (ext === '.csv') return fromRows(parseCsv(await read.text(def.source)), def.headerRow ?? 1);
  if (ext === '.json') return fromJson(await read.text(def.source), def.path);
  if (ext === '.xls') throw new Error('old .xls format: open it in Excel and save it as .xlsx');
  throw new Error(`unsupported file type "${ext}": use .xlsx, .csv or .json`);
}

function fail(def: { name: string; source: string }, problems: string[]): never {
  const shown = problems.slice(0, MAX_PROBLEMS).map((p) => `  ${p}`);
  if (problems.length > MAX_PROBLEMS) shown.push(`  … and ${problems.length - MAX_PROBLEMS} more`);
  const count = problems.length === 1 ? '1 problem' : `${problems.length} problems`;
  throw new Error([`${def.name} (${def.source}) has ${count}:`, ...shown].join('\n'));
}

const reason = (error: unknown) => (error instanceof Error ? error.message : String(error));

export async function importDataset<C extends Columns, Out>(
  def: Dataset<C, Out>,
  read: Readers,
): Promise<{ data: Out | RowOf<C>[]; summary: Summary }> {
  if (!/^[a-z0-9]+(-[a-z0-9]+)*$/.test(def.name))
    fail(def, [`name "${def.name}" must be kebab-case, e.g. q3-sales`]);
  let table: Table;
  try {
    table = await readTable(def, read);
  } catch (error) {
    fail(def, [reason(error)]);
  }

  const used = Object.values(def.columns).map((column) => column.header);
  const missing = used.filter(
    (header) => !table.headers.some((h) => normalise(h) === normalise(header)),
  );
  if (missing.length)
    fail(
      def,
      missing.map(
        (h) => `column "${h}" not found. Columns in the source: ${table.headers.join(', ')}`,
      ),
    );

  const problems: string[] = [];
  const rows: RowOf<C>[] = [];
  for (const { label, cell } of table.rows) {
    try {
      if (def.keep && !def.keep(cell)) continue;
    } catch (error) {
      problems.push(`${label}: ${reason(error)}`);
      continue;
    }
    const row: Record<string, unknown> = {};
    for (const [key, column] of Object.entries(def.columns)) {
      try {
        row[key] = column.parse(cell(column.header));
      } catch (error) {
        const message = reason(error);
        problems.push(
          message.startsWith('column "')
            ? message
            : `${label}, column "${column.header}": ${message}`,
        );
      }
    }
    rows.push(row as RowOf<C>); // every column key was set above, or a problem was recorded
  }
  if (problems.length) fail(def, [...new Set(problems)]);

  const usedSet = new Set(used.map(normalise));
  return {
    data: def.shape ? def.shape(rows) : rows,
    summary: {
      name: def.name,
      source: def.source,
      output: `src/data/${def.name}.generated.json`,
      rowsRead: table.rows.length,
      rowsKept: rows.length,
      columnsUsed: table.headers.filter((h) => usedSet.has(normalise(h))),
      columnsDropped: table.headers.filter((h) => !usedSet.has(normalise(h))),
    },
  };
}

const kb = (bytes: number) => `${(bytes / 1024).toFixed(1)} kB`;
const named = (list: string[]) => (list.length ? ` (${list.join(', ')})` : '');

export function formatSummary(s: Summary, bytes: number): string {
  return [
    `✔ ${s.name}: ${s.source} → ${s.output} (${kb(bytes)})`,
    `  rows: ${s.rowsRead} read, ${s.rowsKept} kept`,
    `  columns: ${s.columnsUsed.length} kept${named(s.columnsUsed)}, ${s.columnsDropped.length} left out${named(s.columnsDropped)}`,
  ].join('\n');
}
