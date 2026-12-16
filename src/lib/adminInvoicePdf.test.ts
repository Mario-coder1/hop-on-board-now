import { describe, expect, it, vi } from 'vitest';
vi.mock('pdfmake/build/pdfmake', () => ({ default: { addVirtualFileSystem: vi.fn(), createPdf: vi.fn(() => ({ getBlob: () => Promise.resolve(new Blob(['pdf'])) })) } }));
vi.mock('./invoice', () => ({ ISSUER: { name: 'Dominko s.r.o.' } }));
import { adminInvoicePdf, adminInvoicesZip } from './adminInvoicePdf';
import type { InvoicePayment } from './adminInvoices';
const payment: InvoicePayment = { id: 'ch_abc123', created: '2026-10-07T12:00:00Z', amount: 1, refunded: 0, currency: 'eur', customer_name: 'Ján', customer_email: null, description: null, payment_intent: null };
describe('invoice generation safeguards', () => {
  it('rejects an issue date before the actual payment', async () => {
    await expect(adminInvoicePdf(payment, '2026-10-06', '20260001')).rejects.toThrow('pred prijatím');
  });
  it('rejects empty invoice numbers rather than silently replacing them', async () => {
    await expect(adminInvoicePdf(payment, '2026-10-07', '')).rejects.toThrow('číslo');
  });
  it('rejects duplicate invoice numbers in the same ZIP', async () => {
    await expect(adminInvoicesZip([payment, { ...payment, id: 'ch_def456' }], '2026-10', '2026-12-16', { ch_abc123: '20260001', ch_def456: '20260001' })).rejects.toThrow('jedinečné');
  });
});