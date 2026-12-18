import { splitVat, VAT_RATE, toCents, formatEurCents } from './money';
import { csvCell } from './csvSafe';

export interface InvoicePayment {
  id: string; created: string; amount: number; refunded: number;
  amount_cents?: number | null; refunded_cents?: number | null;
  stripe_fee_cents?: number | null; currency: string;
  customer_name: string | null; customer_email: string | null;
  description: string | null; payment_intent: string | null;
}
export const paymentCents = (p: InvoicePayment) => p.amount_cents ?? toCents(p.amount);
export const refundCents = (p: InvoicePayment) => p.refunded_cents ?? toCents(p.refunded);
export function invoiceExclusion(p: InvoicePayment): string | null {
  if (!Number.isSafeInteger(paymentCents(p)) || paymentCents(p) <= 0) return 'Bez prijatej platby';
  if (refundCents(p) > 0) return 'Refundácia – vyžaduje samostatný opravný doklad';
  if (p.currency.toLowerCase() !== 'eur') return 'Iná mena – potrebuje účtovnú kontrolu';
  if (paymentCents(p) > 10000) return 'Nad 100 € – doplň úplné údaje odberateľa mimo tohto exportu';
  if (!/^ch_[a-zA-Z0-9]+$/.test(p.id) || !Number.isFinite(Date.parse(p.created))) return 'Neplatné údaje platby';
  return null;
}
export const slovakPaymentDate = (created: string) => new Intl.DateTimeFormat('sv-SE', { timeZone: 'Europe/Bratislava' }).format(new Date(created));
// Numeric yearly sequence matching the owner's existing invoices, e.g. 20260004.
// The full year's payments are supplied by the server so a monthly export keeps its sequence.
export function adminInvoiceNumbers(payments: InvoicePayment[]): Record<string, string> {
  const counters: Record<string, number> = {};
  const result: Record<string, string> = {};
  const ordered = [...payments].sort((a, b) => Date.parse(a.created) - Date.parse(b.created) || a.id.localeCompare(b.id));
  for (const payment of ordered) {
    if (invoiceExclusion(payment)) continue;
    const year = slovakPaymentDate(payment.created).slice(0, 4);
    counters[year] = (counters[year] ?? 0) + 1;
    result[payment.id] = `${year}${String(counters[year]).padStart(4, '0')}`;
  }
  return result;
}
export function invoicesCsv(payments: InvoicePayment[], issueDates: Record<string, string>, numbers: Record<string, string>) {
  const header = ['cislo_faktury', 'datum_vyhotovenia', 'datum_prijatia_platby', 'zakaznik', 'email', 'zaklad_dane', 'dph_23', 'spolu', 'stripe_poplatok', 'stripe_platba'];
  const defaults = adminInvoiceNumbers(payments);
  const lines = payments.map(p => {
    const { baseCents, vatCents } = splitVat(paymentCents(p), VAT_RATE);
    return [numbers[p.id] ?? defaults[p.id], issueDates[p.id] ?? slovakPaymentDate(p.created), slovakPaymentDate(p.created), p.customer_name || '', p.customer_email || '', formatEurCents(baseCents), formatEurCents(vatCents), formatEurCents(paymentCents(p)), formatEurCents(p.stripe_fee_cents || 0), p.id].map(value => csvCell(value)).join(';');
  });
  return '\uFEFF' + [header.join(';'), ...lines].join('\r\n');
}