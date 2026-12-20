import { describe, expect, it } from 'vitest';
import { analyze, type Budget, checkFiles, formatReport } from './dist-report.ts';

const budget: Budget = { gzipBytes: 14_000, brotliBytes: 12_000, criticalCssBytes: 8_000 };
const page = (head: string, body = ''): string =>
  `<!doctype html><html><head>${head}</head><body>${body}</body></html>`;

describe('analyze', () => {
  it('passes a self-contained page', () => {
    const r = analyze(
      page('<style>a{color:red}</style>', '<script type=module>1</script>'),
      budget,
    );
    expect(r.errors).toEqual([]);
    expect(r.criticalCssBytes).toBe(12);
  });

  it('flags external resources', () => {
    const r = analyze(page('<style>a{}</style><link rel=stylesheet href=/x.css>'), budget);
    expect(r.errors).toContain('External resource: <link href="/x.css">');
  });

  it('allows data: URIs and flags external css url()', () => {
    const r = analyze(
      page('<style>a{background:url(data:x)}b{background:url(/i.png)}</style>'),
      budget,
    );
    expect(r.errors).toEqual(['External CSS url(): /i.png']);
  });

  it('flags render-blocking scripts and missing critical CSS', () => {
    const r = analyze(page('<script>1</script>'), budget);
    expect(r.errors).toEqual([
      'Render-blocking classic <script> in <head>',
      'No critical CSS found in <head>',
    ]);
  });

  it('enforces the budget', () => {
    const r = analyze(page(`<style>${'a'.repeat(100)}</style>`), {
      ...budget,
      criticalCssBytes: 10,
    });
    expect(r.errors).toContain('critical CSS 100 B > budget 10 B');
  });
});

describe('checkFiles', () => {
  it('accepts exactly index.html', () => {
    expect(checkFiles(['index.html'])).toEqual([]);
  });

  it('rejects extra or missing files', () => {
    expect(checkFiles(['index.html', 'a.js'])).toEqual([
      'dist/ must contain only index.html, found: index.html, a.js',
    ]);
    expect(checkFiles([])).toEqual(['dist/ must contain only index.html, found: (nothing)']);
  });
});

describe('formatReport', () => {
  const report = analyze(page('<style>a{}</style>'), budget);

  it('reports success', () => {
    expect(formatReport(report, budget)).toContain(
      '✔ dist/index.html is a single self-contained file',
    );
  });

  it('lists every error', () => {
    const text = formatReport({ ...report, errors: ['one', 'two'] }, budget);
    expect(text).toContain('✖ dist check failed:\n  - one\n  - two');
  });
});
