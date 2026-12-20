import { describe, expect, expectTypeOf, it } from 'vitest';
import { number, oneOf, optional, text } from './columns.ts';
import {
  type Cell,
  type Columns,
  type DataOf,
  defineDataset,
  formatSummary,
  importDataset,
  type Readers,
} from './dataset.ts';

const sheet: unknown[][] = [
  ['Q3 sales (confidential)', null, null, null],
  ['Region', 'Owner email', 'Revenue (EUR)', 'Status'],
  ['North', 'ann@example.com', 1200.4, 'on track'],
  [null, null, null, null],
  ['South', 'bob@example.com', '950', 'at risk'],
  ['Total', null, 2150.4, null],
];

const readers = (files: Record<string, unknown>): Readers => ({
  async xlsx(path, sheetName) {
    const rows = files[`${path}#${sheetName ?? 1}`];
    if (!rows) throw new Error(`no fixture for ${path}`);
    return rows as unknown[][];
  },
  async text(path) {
    const content = files[path];
    if (typeof content !== 'string') throw new Error(`no fixture for ${path}`);
    return content;
  },
});

const base = {
  name: 'sales',
  source: 'data/source/q3.xlsx',
  sheet: 'Q3',
  headerRow: 2,
  keep: (cell: Cell) => cell('Region') !== 'Total', // totals rows have blank cells, so filter before parsing
};
const withColumns = <C extends Columns>(columns: C) => defineDataset({ ...base, columns });
const sales = withColumns({
  region: text('Region'),
  revenue: number('revenue (eur)', { decimals: 0 }),
  status: oneOf('Status', ['on track', 'at risk', 'late']),
});
const files = { 'data/source/q3.xlsx#Q3': sheet };

describe('importDataset', () => {
  it('filters rows on their raw cells, before parsing, so totals rows with blanks never fail', async () => {
    const { data } = await importDataset(sales, readers(files));
    expect(data).toEqual([
      { region: 'North', revenue: 1200, status: 'on track' },
      { region: 'South', revenue: 950, status: 'at risk' },
    ]);
  });

  it('keeps only the chosen columns, typed, skipping empty and filtered rows', async () => {
    const { data } = await importDataset(
      withColumns({ region: text('Region'), revenue: number('Revenue (EUR)', { decimals: 0 }) }),
      readers(files),
    );
    expect(data).toEqual([
      { region: 'North', revenue: 1200 },
      { region: 'South', revenue: 950 },
    ]);
  });

  it('reports what was read, kept and dropped, naming every column left out of the file', async () => {
    const { summary } = await importDataset(
      withColumns({ region: text('Region'), revenue: number('Revenue (EUR)') }),
      readers(files),
    );
    expect(summary).toEqual({
      name: 'sales',
      source: 'data/source/q3.xlsx',
      output: 'src/data/sales.generated.json',
      rowsRead: 3,
      rowsKept: 2,
      columnsUsed: ['Region', 'Revenue (EUR)'],
      columnsDropped: ['Owner email', 'Status'],
    });
  });

  it('fails with every bad cell, by source row and column, and writes nothing', async () => {
    const bad = [sheet[1], ['North', 'x', 'n/a', 'done'], ['South', 'y', '12', 'late']];
    await expect(
      importDataset(sales, readers({ 'data/source/q3.xlsx#Q3': [['title'], ...bad] })),
    ).rejects.toThrow(
      [
        'sales (data/source/q3.xlsx) has 2 problems:',
        '  row 3, column "revenue (eur)": "n/a" is not a number',
        '  row 3, column "Status": "done" is not one of: on track, at risk, late',
      ].join('\n'),
    );
  });

  it('names a missing column and lists the ones that exist', async () => {
    const def = withColumns({ margin: number('Margin') });
    await expect(importDataset(def, readers(files))).rejects.toThrow(
      'column "Margin" not found. Columns in the source: Region, Owner email, Revenue (EUR), Status',
    );
  });

  it('says when the header row is empty, which usually means the wrong headerRow', async () => {
    const def = defineDataset({
      name: 'r',
      source: 'data/source/r.xlsx',
      headerRow: 9,
      columns: { a: text('A') },
    });
    await expect(
      importDataset(def, readers({ 'data/source/r.xlsx#1': [['A'], ['x']] })),
    ).rejects.toThrow('no column headers in row 9: set headerRow to the row with the headers');
  });

  it('refuses a column whose header appears twice', async () => {
    const twice = [
      ['Region', 'Region'],
      ['North', 'South'],
    ];
    const def = defineDataset({
      name: 'r',
      source: 'data/source/r.xlsx',
      columns: { region: text('Region') },
    });
    await expect(importDataset(def, readers({ 'data/source/r.xlsx#1': twice }))).rejects.toThrow(
      'column "Region" appears 2 times',
    );
  });

  it('aggregates with shape before anything is written', async () => {
    const def = defineDataset({
      ...base,
      columns: { region: text('Region'), revenue: number('Revenue (EUR)') },
      shape: (rows) => ({
        total: rows.reduce((sum, row) => sum + row.revenue, 0),
        regions: rows.length,
      }),
    });
    const { data, summary } = await importDataset(def, readers(files));
    expect(data).toEqual({ total: 2150.4, regions: 2 });
    expect(summary.rowsKept).toBe(2);
  });

  it('reads CSV files, with the header on the first row by default', async () => {
    const def = defineDataset({
      name: 'people',
      source: 'data/source/people.csv',
      columns: { name: text('Name') },
    });
    const { data } = await importDataset(
      def,
      readers({ 'data/source/people.csv': 'Name;Salary\nAnn;100\n' }),
    );
    expect(data).toEqual([{ name: 'Ann' }]);
  });

  it('reads JSON arrays of objects, at a dotted path, with dotted column names', async () => {
    const json = JSON.stringify({
      data: { items: [{ id: 7, owner: { name: 'Ann', email: 'a@x' } }] },
    });
    const def = defineDataset({
      name: 'items',
      source: 'data/source/export.json',
      path: 'data.items',
      columns: { id: number('id'), owner: text('owner.name') },
    });
    const { data, summary } = await importDataset(
      def,
      readers({ 'data/source/export.json': json }),
    );
    expect(data).toEqual([{ id: 7, owner: 'Ann' }]);
    expect(summary.columnsDropped).toEqual(['owner.email']);
  });

  it('explains JSON that is not an array of objects', async () => {
    const def = defineDataset({
      name: 'x',
      source: 'data/source/x.json',
      columns: { id: number('id') },
    });
    await expect(importDataset(def, readers({ 'data/source/x.json': '{"a":1}' }))).rejects.toThrow(
      'expected an array of objects',
    );
  });

  it('asks for .xlsx instead of the old .xls format, and rejects other files', async () => {
    const def = (source: string) =>
      defineDataset({ name: 'x', source, columns: { id: number('id') } });
    await expect(importDataset(def('data/source/old.xls'), readers({}))).rejects.toThrow(
      'save it as .xlsx',
    );
    await expect(importDataset(def('data/source/notes.txt'), readers({}))).rejects.toThrow(
      'use .xlsx, .csv or .json',
    );
  });

  it('only accepts kebab-case names, which become the output file name', async () => {
    const def = defineDataset({
      name: '../oops',
      source: 'data/source/x.csv',
      columns: { id: number('id') },
    });
    await expect(importDataset(def, readers({}))).rejects.toThrow('kebab-case');
  });
});

describe('defineDataset', () => {
  it('returns a job the data command can run', async () => {
    const job = defineDataset({
      name: 'people',
      source: 'data/source/p.csv',
      columns: { name: text('Name') },
    });
    const { data, summary } = await job.run(readers({ 'data/source/p.csv': 'Name\nAnn\n' }));
    expect(job.name).toBe('people');
    expect(data).toEqual([{ name: 'Ann' }]);
    expect(summary.output).toBe('src/data/people.generated.json');
  });
});

describe('DataOf', () => {
  it('is the row type of the columns, or what shape returns', () => {
    const rows = defineDataset({
      name: 'a',
      source: 'a.csv',
      columns: { n: number('N'), s: optional(text('S')) },
    });
    const totals = defineDataset({ ...rows, shape: (r) => ({ count: r.length }) });
    expectTypeOf<DataOf<typeof rows>>().toEqualTypeOf<{ n: number; s: string | null }[]>();
    expectTypeOf<DataOf<typeof totals>>().toEqualTypeOf<{ count: number }>();
  });
});

describe('formatSummary', () => {
  it('says what went into the file and what was left out', () => {
    const text = formatSummary(
      {
        name: 'sales',
        source: 'data/source/q3.xlsx',
        output: 'src/data/sales.generated.json',
        rowsRead: 1204,
        rowsKept: 1180,
        columnsUsed: ['Region', 'Revenue'],
        columnsDropped: ['Email', 'Salary'],
      },
      18_650,
    );
    expect(text).toBe(
      [
        '✔ sales: data/source/q3.xlsx → src/data/sales.generated.json (18.2 kB)',
        '  rows: 1204 read, 1180 kept',
        '  columns: 2 kept (Region, Revenue), 2 left out (Email, Salary)',
      ].join('\n'),
    );
  });
});
