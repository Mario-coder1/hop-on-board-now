/** Quantity is immutable once booked; missing legacy checkout metadata means one. */
export function bookingSeatCount(value: unknown = 1): number {
  const count = typeof value === 'string' && /^\d+$/.test(value) ? Number(value) : value;
  if (typeof count !== 'number' || !Number.isSafeInteger(count) || count < 1) {
    throw new Error('Vyberte platný počet cestujúcich');
  }
  return count;
}

/** Unit fare and minimum fee are rounded BEFORE multiplying by seats. */
export function groupBookingTotals(unitCash: number, count: number, freeSeat = false) {
  const seats = bookingSeatCount(count);
  const cashCents = Math.round(unitCash * 100);
  const feeCents = Math.max(100, Math.round(cashCents * 0.15));
  return {
    cashToDriver: cashCents * seats / 100,
    bookingFee: feeCents * (seats - (freeSeat ? 1 : 0)) / 100,
    unitBookingFee: feeCents / 100,
  };
}