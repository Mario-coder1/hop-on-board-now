import { describe, expect, it, vi } from 'vitest';
vi.mock('pdfmake/build/pdfmake', () => ({ default: { addVirtualFileSystem: vi.fn(), createPdf: vi.fn(() => ({ getBlob: () => Promise.resolve({ arrayBuffer: async () => new Uint8Array([1, 2, 3]).buffer }) })) } }));
vi.mock('jszip', () => ({ default: class { folder() { return this; } file() { return this; } async generateAsync() { return new Blob(['zip']); } } }));
vi.mock('./invoice', () => ({ ISSUER: { name: 'Dominko s.r.o.' } }));
import pdfMake from 'pdfmake/build/pdfmake';
import { adminInvoicePdf, adminInvoicesZip } from './adminInvoicePdf';
import type { InvoicePayment } from './adminInvoices';
const payment: InvoicePayment = { id: 'ch_abc123', created: '2026-10-07T12:00:00Z', amount: 1, refunded: 0, currency: 'eur', customer_name: 'Ján', customer_email: null, description: null, payment_intent: null };
describe('invoice generation safeguards', () => {
  it('generates each PDF in a ZIP with its own payment date or explicit correction', async () => {
    vi.mocked(pdfMake.createPdf).mockClear();
    const second = { ...payment, id: 'ch_def456', created: '2026-10-21T23:30:00Z' };
    await adminInvoicesZip([payment, second], '2026-10', {}, {});
    const contents = vi.mocked(pdfMake.createPdf).mock.calls.map(call => JSON.stringify(call[0].content));
    expect(contents[0]).toContain('Dátum vyhotovenia: 07.10.2026');
    expect(contents[0]).toContain('Číslo: 20260001');
    expect(contents[1]).toContain('Dátum vyhotovenia: 22.10.2026');
    expect(contents[1]).toContain('Číslo: 20260002');
    await adminInvoicesZip([payment, second], '2026-10', { ch_abc123: '2026-12-16' }, {});
    const corrected = vi.mocked(pdfMake.createPdf).mock.calls.slice(2).map(call => JSON.stringify(call[0].content));
    expect(corrected[0]).toContain('Dátum vyhotovenia: 16.12.2026');
    expect(corrected[1]).toContain('Dátum vyhotovenia: 22.10.2026');
  });
  it('rejects an issue date before the actual payment', async () => {
    await expect(adminInvoicePdf(payment, '2026-10-06', '20260001')).rejects.toThrow('pred prijatím');
  });
  it('accepts only numeric invoice numbers', async () => {
    await expect(adminInvoicePdf(payment, '2026-10-07', '')).rejects.toThrow('iba číslice');
    await expect(adminInvoicePdf(payment, '2026-10-07', 'TM-2026-ch_abc123')).rejects.toThrow('iba číslice');
    await expect(adminInvoicePdf(payment, '2026-10-07', '20260001')).resolves.toBeDefined();
  });
  it('keeps the full-year sequence when exporting only a later month', async () => {
    vi.mocked(pdfMake.createPdf).mockClear();
    const second = { ...payment, id: 'ch_def456', created: '2026-11-10T12:00:00Z' };
    await adminInvoicesZip([second], '2026-11', {}, {}, [payment, second]);
    expect(JSON.stringify(vi.mocked(pdfMake.createPdf).mock.calls[0][0].content)).toContain('Číslo: 20260002');
  });
  it('rejects duplicate invoice numbers in the same ZIP', async () => {
    await expect(adminInvoicesZip([payment, { ...payment, id: 'ch_def456' }], '2026-10', {}, { ch_abc123: '20260001', ch_def456: '20260001' })).rejects.toThrow('jedinečné');
  });
});