/**
 * Pure analysis behind the dist gate (scripts/check-dist.ts).
 * 14 kB gzip is the default budget because that fits in the first TCP round trip (initcwnd = 10 packets).
 */
import { brotliCompressSync, constants, gzipSync } from 'node:zlib';

export interface Budget {
  gzipBytes: number;
  brotliBytes: number;
  criticalCssBytes: number;
}

export interface Report {
  rawBytes: number;
  gzipBytes: number;
  brotliBytes: number;
  criticalCssBytes: number;
  deferredCssBytes: number;
  jsBytes: number;
  errors: string[];
}

/** Attributes that make the browser fetch something. */
const FETCHING =
  /<(script|link|img|source|iframe|video|audio|embed|object|track|image)\b[^>]*?\s(src|href|srcset|data|poster)\s*=\s*["']?([^"'\s>]+)/gi;
const CSS_URL = /url\(\s*["']?([^"')]+)["']?\s*\)/gi;
const isInline = (url: string): boolean => url.startsWith('data:') || url.startsWith('#');

const bodyOf = (re: RegExp, html: string): string[] =>
  [...html.matchAll(re)].map((m) => m[1] ?? '');

export function analyze(html: string, budget: Budget): Report {
  const errors: string[] = [];
  const headEnd = html.search(/<\/head>|<body/i);
  const head = headEnd === -1 ? html : html.slice(0, headEnd);
  const rest = headEnd === -1 ? '' : html.slice(headEnd);

  const styleRe = /<style[^>]*>([\s\S]*?)<\/style>/gi;
  const criticalCss = bodyOf(styleRe, head).join('');
  const deferredCss = bodyOf(styleRe, rest).join('');
  const js = bodyOf(/<script[^>]*>([\s\S]*?)<\/script>/gi, html).join('');

  for (const m of html.matchAll(FETCHING)) {
    const [, tag, name, url = ''] = m;
    if (!isInline(url)) errors.push(`External resource: <${tag} ${name}="${url}">`);
  }
  for (const url of bodyOf(CSS_URL, criticalCss + deferredCss)) {
    if (!isInline(url)) errors.push(`External CSS url(): ${url}`);
  }
  if (/<script[^>]*>/i.test(head) && !/<script[^>]*type=["']?module/i.test(head)) {
    errors.push('Render-blocking classic <script> in <head>');
  }
  if (!criticalCss) errors.push('No critical CSS found in <head>');

  const buf = Buffer.from(html);
  const report: Report = {
    rawBytes: buf.length,
    gzipBytes: gzipSync(buf, { level: 9 }).length,
    brotliBytes: brotliCompressSync(buf, {
      params: { [constants.BROTLI_PARAM_QUALITY]: 11 },
    }).length,
    criticalCssBytes: Buffer.byteLength(criticalCss),
    deferredCssBytes: Buffer.byteLength(deferredCss),
    jsBytes: Buffer.byteLength(js),
    errors,
  };

  const over = (label: string, actual: number, limit: number): void => {
    if (actual > limit) errors.push(`${label} ${actual} B > budget ${limit} B`);
  };
  over('gzip', report.gzipBytes, budget.gzipBytes);
  over('brotli', report.brotliBytes, budget.brotliBytes);
  over('critical CSS', report.criticalCssBytes, budget.criticalCssBytes);
  return report;
}

/** dist/ must hold exactly one file: index.html. */
export function checkFiles(files: readonly string[]): string[] {
  return files.length === 1 && files[0] === 'index.html'
    ? []
    : [`dist/ must contain only index.html, found: ${files.join(', ') || '(nothing)'}`];
}

const kb = (n: number): string => `${(n / 1024).toFixed(2).padStart(7)} kB`;

export function formatReport(r: Report, budget: Budget): string {
  const lines = [
    `raw          ${kb(r.rawBytes)}`,
    `gzip         ${kb(r.gzipBytes)}  (budget ${kb(budget.gzipBytes).trim()})`,
    `brotli       ${kb(r.brotliBytes)}  (budget ${kb(budget.brotliBytes).trim()})`,
    `critical css ${kb(r.criticalCssBytes)}  (budget ${kb(budget.criticalCssBytes).trim()})`,
    `body css     ${kb(r.deferredCssBytes)}  (full sheet, end of <body>)`,
    `js           ${kb(r.jsBytes)}`,
    '',
    r.errors.length
      ? `✖ dist check failed:\n  - ${r.errors.join('\n  - ')}`
      : '✔ dist/index.html is a single self-contained file within budget',
  ];
  return lines.join('\n');
}
