// All dates are UTC, formatted as YYYY-MM-DD (Postgres `date`).

export function toUtcDateString(d: Date): string {
  return d.toISOString().slice(0, 10);
}

export function utcToday(now: Date = new Date()): string {
  return toUtcDateString(now);
}

export function addDays(date: string, days: number): string {
  const d = new Date(`${date}T00:00:00Z`);
  d.setUTCDate(d.getUTCDate() + days);
  return toUtcDateString(d);
}
