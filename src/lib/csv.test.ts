import { describe, expect, test } from 'vitest';
import { sanitizeCsvRow, sanitizeCsvValue, sanitizeCsvRows } from './csv';

describe('CSV sanitization', () => {
  test.each(['=SUM(A1:A2)', '+cmd', '-2', '@name', '\tvalue', '\rvalue'])(
    'prefixes formula trigger %s',
    value => expect(sanitizeCsvValue(value)).toBe(`'${value}`),
  );

  test('leaves ordinary values and numbers unchanged', () => {
    expect(sanitizeCsvValue('homepage')).toBe('homepage');
    expect(sanitizeCsvValue(42)).toBe(42);
  });

  test('sanitizes every string cell in rows', () => {
    expect(sanitizeCsvRow({ label: '=HYPERLINK("x")', count: 3 })).toEqual({
      label: "'=HYPERLINK(\"x\")",
      count: 3,
    });
    expect(sanitizeCsvRows([{ label: '@name' }])).toEqual([{ label: "'@name" }]);
  });
});
