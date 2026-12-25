const CSV_FORMULA_TRIGGERS = new Set(['=', '+', '-', '@', '\t', '\r', '\n']);

export function sanitizeCsvValue(value: unknown): unknown {
  if (typeof value === 'string' && value.length > 0 && (CSV_FORMULA_TRIGGERS.has(value[0]) || /^[\s]+[=+@-]/.test(value))) {
    return `'${value}`;
  }
  return value;
}

export function sanitizeCsvRow(row: Record<string, unknown>): Record<string, unknown> {
  return Object.fromEntries(Object.entries(row).map(([key, value]) => [key, sanitizeCsvValue(value)]));
}

export function sanitizeCsvRows<T extends Record<string, unknown>>(rows: T[]): T[] {
  return rows.map(row => sanitizeCsvRow(row) as T);
}
