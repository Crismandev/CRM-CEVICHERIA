export function money(value: number): number {
  return Math.round((value + Number.EPSILON) * 100) / 100;
}

export function splitIgv(total: number): { subtotal: number; igv: number } {
  const subtotal = money(total / 1.18);
  return { subtotal, igv: money(total - subtotal) };
}

export function atLocal(daysAgo: number, hours: number, minutes: number): string {
  const date = new Date();
  date.setDate(date.getDate() - daysAgo);
  date.setHours(hours, minutes, 0, 0);
  return date.toISOString();
}

export function isSameLocalDay(iso: string, reference = new Date()): boolean {
  return new Date(iso).toDateString() === reference.toDateString();
}

export function todayKey(reference = new Date()): string {
  return `${reference.getFullYear()}-${reference.getMonth() + 1}-${reference.getDate()}`;
}
