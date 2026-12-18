import { describe, it, expect } from 'vitest';
import { adminInvoiceNumbers, invoiceExclusion, invoicesCsv, slovakPaymentDate, type InvoicePayment } from './adminInvoices';
const payment: InvoicePayment = { id: 'ch_abc123', created: '2026-10-07T12:00:00Z', amount: 1, refunded: 0, amount_cents: 100, currency: 'eur', customer_name: 'Ján', customer_email: null, description: null, payment_intent: null };
describe('admin invoice exports', () => {
  it('exports 1 euro as 0.81 base and 0.19 VAT without deducting Stripe fee', () => {
    const csv = invoicesCsv([{ ...payment, stripe_fee_cents: 27 }], {}, {});
    expect(csv).toContain('0.81'); expect(csv).toContain('0.19'); expect(csv).toContain('1.00'); expect(csv).toContain('0.27');
  });
  it('assigns numeric yearly sequences regardless of payment order', () => {
    const second = { ...payment, id: 'ch_xyz123', created: '2026-10-21T12:00:00Z' };
    const nextYear = { ...payment, id: 'ch_next123', created: '2027-01-03T12:00:00Z' };
    const numbers = adminInvoiceNumbers([nextYear, second, payment]);
    expect(numbers).toEqual({ ch_abc123: '20260001', ch_xyz123: '20260002', ch_next123: '20270001' });
    expect(Object.values(numbers).every(number => /^\d+$/.test(number))).toBe(true);
    expect(adminInvoiceNumbers([payment, second, nextYear])).toEqual(numbers);
  });
  it('keeps original invoice numbers entered by the administrator', () => {
    expect(invoicesCsv([payment], {}, { ch_abc123: '20260001' })).toContain('20260001');
  });
  it('excludes fully and partially refunded payments rather than inventing corrective invoices', () => {
    expect(invoiceExclusion({ ...payment, refunded_cents: 100 })).toMatch('Refundácia');
    expect(invoiceExclusion({ ...payment, refunded_cents: 50 })).toMatch('Refundácia');
    expect(invoiceExclusion(payment)).toBeNull();
  });
  it('limits simplified exports to EUR payments up to 100 euros', () => {
    expect(invoiceExclusion({ ...payment, amount_cents: 10000 })).toBeNull();
    expect(invoiceExclusion({ ...payment, amount_cents: 10001 })).toMatch('Nad 100');
    expect(invoiceExclusion({ ...payment, currency: 'usd' })).toMatch('Iná mena');
  });
  it('assigns a separate issue date to each payment, including Slovak midnight', () => {
    const second = { ...payment, id: 'ch_next123', created: '2026-10-21T23:30:00Z' };
    const rows = invoicesCsv([payment, second], {}, {}).split('\r\n').slice(1).map(row => row.split(';'));
    expect(rows.map(row => row.slice(1, 3))).toEqual([['2026-10-07', '2026-10-07'], ['2026-10-22', '2026-10-22']]);
    const corrected = invoicesCsv([payment, second], { ch_abc123: '2026-12-16' }, {}).split('\r\n').slice(1).map(row => row.split(';'));
    expect(corrected.map(row => row.slice(1, 3))).toEqual([['2026-12-16', '2026-10-07'], ['2026-10-22', '2026-10-22']]);
  });
  it('uses Slovak payment dates near midnight', () => {
    expect(slovakPaymentDate('2026-10-07T23:30:00Z')).toBe('2026-10-08');
  });
});