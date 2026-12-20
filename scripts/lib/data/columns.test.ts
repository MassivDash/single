import { describe, expect, it } from 'vitest';
import { date, number, oneOf, optional, percent, text } from './columns.ts';

const ok = <T>(column: { parse(value: unknown): T }, value: unknown) => column.parse(value);

describe('text', () => {
  it('trims and keeps the header it reads from', () => {
    const column = text('Region');
    expect(column.header).toBe('Region');
    expect(ok(column, '  North ')).toBe('North');
    expect(ok(column, 42)).toBe('42');
  });

  it('rejects empty cells', () => {
    expect(() => text('Region').parse('  ')).toThrow('is empty');
    expect(() => text('Region').parse(null)).toThrow('is empty');
  });
});

describe('number', () => {
  it('reads numbers and numeric text with thousands separators and currency', () => {
    expect(ok(number('Revenue'), 1234.5)).toBe(1234.5);
    expect(ok(number('Revenue'), '€ 1,234.50')).toBe(1234.5);
    expect(ok(number('Revenue'), '1 234')).toBe(1234);
  });

  it('reads decimal commas when told to', () => {
    expect(ok(number('Revenue', { decimal: ',' }), '1.234,5')).toBe(1234.5);
    expect(ok(number('Revenue', { decimal: ',' }), '1 234,5')).toBe(1234.5);
  });

  it('rounds to the precision the report shows', () => {
    expect(ok(number('Revenue', { decimals: 0 }), 1234.56)).toBe(1235);
    expect(ok(number('Share', { decimals: 2 }), 0.123456)).toBe(0.12);
  });

  it('rejects text that is not a number instead of guessing', () => {
    expect(() => number('Revenue').parse('12.5k')).toThrow('"12.5k" is not a number');
    expect(() => number('Revenue').parse('1,5')).toThrow('not a number');
    expect(() => number('Revenue').parse(true)).toThrow('not a number');
  });

  it('rejects empty cells', () => {
    expect(() => number('Revenue').parse('')).toThrow('is empty');
  });
});

describe('percent', () => {
  it('returns a fraction from Excel percent cells and from "15%" text', () => {
    expect(ok(percent('Margin'), 0.15)).toBe(0.15);
    expect(ok(percent('Margin'), '15%')).toBe(0.15);
    expect(ok(percent('Margin'), '12,5 %')).toBe(0.125);
  });

  it('rejects a bare number in text, which is ambiguous (15 or 0.15?)', () => {
    expect(() => percent('Margin').parse('15')).toThrow('add a % sign');
  });
});

describe('date', () => {
  it('returns YYYY-MM-DD from dates, Excel serial numbers and ISO text', () => {
    expect(ok(date('Month'), new Date(Date.UTC(2026, 2, 31)))).toBe('2026-03-31');
    expect(ok(date('Month'), 46112)).toBe('2026-03-31');
    expect(ok(date('Month'), '2026-03-31T10:00:00Z')).toBe('2026-03-31');
  });

  it('rejects ambiguous text dates like 03/04/2026', () => {
    expect(() => date('Month').parse('03/04/2026')).toThrow('ambiguous');
  });

  it('rejects impossible dates', () => {
    expect(() => date('Month').parse('2026-02-30')).toThrow('not a valid date');
  });
});

describe('oneOf', () => {
  it('accepts only the listed values', () => {
    const status = oneOf('Status', ['on track', 'at risk', 'late'] as const);
    expect(status.parse(' at risk ')).toBe('at risk');
    expect(() => status.parse('done')).toThrow('"done" is not one of: on track, at risk, late');
  });
});

describe('optional', () => {
  it('turns empty cells into null and parses the rest', () => {
    const budget = optional(number('Budget'));
    expect(budget.header).toBe('Budget');
    expect(budget.parse(undefined)).toBeNull();
    expect(budget.parse(' ')).toBeNull();
    expect(budget.parse('12')).toBe(12);
    expect(() => budget.parse('x')).toThrow('not a number');
  });
});
