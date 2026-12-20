/**
 * Column converters for data imports: each one names the source header it reads and turns one cell
 * into a clean, typed value, or throws a short reason ("is empty", "… is not a number"). They are
 * strict on purpose: a wrong number in a report is worse than a failed import.
 */
export interface Column<T> {
  readonly header: string;
  parse(value: unknown): T;
}

const isEmpty = (value: unknown): boolean =>
  value === null || value === undefined || (typeof value === 'string' && value.trim() === '');

function required<T>(header: string, parse: (value: unknown) => T): Column<T> {
  return {
    header,
    parse(value) {
      if (isEmpty(value)) throw new Error('is empty');
      return parse(value);
    },
  };
}

/** Empty cells become null instead of an error. */
export function optional<T>(column: Column<T>): Column<T | null> {
  return { header: column.header, parse: (value) => (isEmpty(value) ? null : column.parse(value)) };
}

export const text = (header: string): Column<string> =>
  required(header, (value) => String(value).trim());

const quote = (value: unknown) => (typeof value === 'string' ? `"${value}"` : String(value));

// Whole groups of three digits only, so "1,5" is never read as 15 or 1.5 by accident.
const NUMBER = {
  '.': /^[+-]?(\d{1,3}(,\d{3})+|\d+)(\.\d+)?$/,
  ',': /^[+-]?(\d{1,3}(\.\d{3})+|\d+)(,\d+)?$/,
};

function toNumber(value: unknown, decimal: '.' | ','): number {
  if (typeof value === 'number' && Number.isFinite(value)) return value;
  // Spaces (incl. non-breaking) and currency symbols are formatting, not part of the number.
  const raw = typeof value === 'string' ? value.replace(/[\s\p{Sc}]/gu, '') : '';
  if (!NUMBER[decimal].test(raw)) throw new Error(`${quote(value)} is not a number`);
  const thousands = decimal === '.' ? ',' : '.';
  return Number(raw.replaceAll(thousands, '').replace(decimal, '.'));
}

const round = (n: number, decimals: number | undefined) =>
  decimals === undefined ? n : Math.round(n * 10 ** decimals) / 10 ** decimals;

export interface NumberOptions {
  /** The decimal separator used in text cells: "." (default) or "," (most of Europe). */
  decimal?: '.' | ',';
  /** Round to the precision the report shows: smaller file, no false precision. */
  decimals?: number;
}

export const number = (
  header: string,
  { decimal = '.', decimals }: NumberOptions = {},
): Column<number> => required(header, (value) => round(toNumber(value, decimal), decimals));

/** A fraction (0.15 for 15%). Excel percent cells already hold the fraction; text needs a % sign. */
export const percent = (
  header: string,
  { decimals }: Pick<NumberOptions, 'decimals'> = {},
): Column<number> =>
  required(header, (value) => {
    if (typeof value === 'number') return round(value, decimals);
    const raw = String(value).trim();
    if (!raw.endsWith('%'))
      throw new Error(`${quote(value)} is ambiguous: add a % sign or use a percent cell`);
    const digits = raw.slice(0, -1).trim();
    return round(
      toNumber(digits, digits.includes(',') && !digits.includes('.') ? ',' : '.') / 100,
      decimals,
    );
  });

const DAY_MS = 86_400_000;
const EXCEL_EPOCH = Date.UTC(1899, 11, 30); // Excel's day 0 (1900 date system, incl. its leap-year bug)
const iso = (ms: number) => new Date(ms).toISOString().slice(0, 10);

/** A calendar date as "YYYY-MM-DD": from date cells, Excel serial numbers or ISO text. */
export const date = (header: string): Column<string> =>
  required(header, (value) => {
    if (value instanceof Date) return iso(value.getTime());
    if (typeof value === 'number') return iso(EXCEL_EPOCH + Math.floor(value) * DAY_MS);
    const match = /^(\d{4})-(\d{2})-(\d{2})/.exec(String(value).trim());
    if (!match) throw new Error(`${quote(value)} is ambiguous: use YYYY-MM-DD text or a date cell`);
    const [, y, m, d] = match.map(Number) as [number, number, number, number];
    const ms = Date.UTC(y, m - 1, d);
    if (iso(ms) !== `${match[1]}-${match[2]}-${match[3]}`)
      throw new Error(`${quote(value)} is not a valid date`);
    return iso(ms);
  });

/** Text that must be one of a fixed set of values (statuses, categories). */
export const oneOf = <const V extends string>(header: string, values: readonly V[]): Column<V> =>
  required(header, (value) => {
    const found = values.find((v) => v === String(value).trim());
    if (found === undefined)
      throw new Error(`${quote(String(value).trim())} is not one of: ${values.join(', ')}`);
    return found;
  });
