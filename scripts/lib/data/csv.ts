/**
 * RFC 4180 CSV parser: quoted cells, "" escapes, newlines inside quotes, CRLF, UTF-8 BOM.
 * The separator (comma, semicolon or tab) is detected from the first line, because Excel in many
 * European locales exports with semicolons.
 */
const SEPARATORS = [',', ';', '\t'] as const;

function detectSeparator(text: string): string {
  const firstLine = text.slice(0, text.search(/\r?\n|$/));
  const count = (sep: string) => firstLine.split(sep).length;
  return SEPARATORS.reduce((best, sep) => (count(sep) > count(best) ? sep : best));
}

export function parseCsv(input: string): string[][] {
  const text = input.replace(/^\uFEFF/, '');
  if (text === '') return [];
  const sep = detectSeparator(text);
  const rows: string[][] = [];
  let row: string[] = [];
  let cell = '';
  let quoted = false;
  for (let i = 0; i < text.length; i++) {
    const ch = text[i];
    if (quoted) {
      if (ch === '"' && text[i + 1] === '"') {
        cell += '"';
        i++;
      } else if (ch === '"') quoted = false;
      else cell += ch;
    } else if (ch === '"') quoted = true;
    else if (ch === sep) {
      row.push(cell);
      cell = '';
    } else if (ch === '\n' || ch === '\r') {
      if (ch === '\r' && text[i + 1] === '\n') i++;
      row.push(cell);
      rows.push(row);
      row = [];
      cell = '';
    } else cell += ch;
  }
  if (quoted) throw new Error('Unterminated quote in CSV');
  if (cell !== '' || row.length) {
    row.push(cell);
    rows.push(row);
  }
  return rows;
}
