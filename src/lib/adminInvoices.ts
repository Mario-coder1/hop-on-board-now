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
// Full charge IDs prevent collisions and remain stable across repeated exports.
export const adminInvoiceNumber = (p: InvoicePayment) => `TM-${slovakPaymentDate(p.created).slice(0, 4)}-${p.id}`;
export function invoicesCsv(payments: InvoicePayment[], issueDates: Record<string, string>, numbers: Record<string, string>) {
  const header = ['cislo_faktury', 'datum_vyhotovenia', 'datum_prijatia_platby', 'zakaznik', 'email', 'zaklad_dane', 'dph_23', 'spolu', 'stripe_poplatok', 'stripe_platba'];
  const lines = payments.map(p => {
    const { baseCents, vatCents } = splitVat(paymentCents(p), VAT_RATE);
    return [numbers[p.id] ?? adminInvoiceNumber(p), issueDates[p.id] ?? slovakPaymentDate(p.created), slovakPaymentDate(p.created), p.customer_name || '', p.customer_email || '', formatEurCents(baseCents), formatEurCents(vatCents), formatEurCents(paymentCents(p)), formatEurCents(p.stripe_fee_cents || 0), p.id].map(value => csvCell(value)).join(';');
  });
  return '\uFEFF' + [header.join(';'), ...lines].join('\r\n');
}