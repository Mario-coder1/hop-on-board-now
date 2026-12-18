import pdfMake from 'pdfmake/build/pdfmake';
import pdfFonts from 'pdfmake/build/vfs_fonts';
import type { TDocumentDefinitions } from 'pdfmake/interfaces';
import JSZip from 'jszip';
import { ISSUER } from './invoice';
import { splitVat, VAT_RATE, formatEurCentsLabel } from './money';
import { adminInvoiceNumbers, invoiceExclusion, invoicesCsv, paymentCents, slovakPaymentDate, type InvoicePayment } from './adminInvoices';

pdfMake.addVirtualFileSystem(pdfFonts as unknown as Record<string, string>);
const dateLabel = (date: string) => date.split('-').reverse().join('.');
export async function adminInvoicePdf(p: InvoicePayment, issueDate: string, number: string): Promise<Blob> {
  if (invoiceExclusion(p)) throw new Error(invoiceExclusion(p)!);
  const paidDate = slovakPaymentDate(p.created);
  if (!/^\d{4}-\d{2}-\d{2}$/.test(issueDate) || !Number.isFinite(Date.parse(issueDate)) || issueDate < paidDate) throw new Error('Dátum vyhotovenia nesmie byť pred prijatím platby.');
  if (!/^\d{1,20}$/.test(number.trim())) throw new Error('Číslo faktúry môže obsahovať iba číslice (najviac 20).');
  const { baseCents, vatCents } = splitVat(paymentCents(p), VAT_RATE);
  const doc: TDocumentDefinitions = {
    pageSize: 'A4', pageMargins: [40, 40, 40, 40], defaultStyle: { font: 'Roboto', fontSize: 10, color: '#172033' },
    content: [
      { text: 'TakeMe', fontSize: 22, bold: true, color: '#0284C7' },
      { text: 'FAKTÚRA', fontSize: 20, bold: true, margin: [0, 18, 0, 8] },
      { text: `Číslo: ${number}`, margin: [0, 0, 0, 22] },
      { columns: [
        { stack: [{ text: 'DODÁVATEĽ', bold: true }, ISSUER.name, ISSUER.address, `IČO: ${ISSUER.ico}`, `DIČ: ${ISSUER.dic}`, `IČ DPH: ${ISSUER.icDph}`, ISSUER.email] },
        { stack: [{ text: 'PLATITEĽ', bold: true }, p.customer_name || 'Súkromná osoba – meno v platbe neuvedené', p.customer_email || ''] },
      ], columnGap: 20, margin: [0, 0, 0, 24] },
      { text: `Dátum vyhotovenia: ${dateLabel(issueDate)}` },
      { text: `Dátum prijatia platby: ${dateLabel(paidDate)}` },
      { text: `Dátum vzniku daňovej povinnosti z prijatej platby: ${dateLabel(paidDate)}`, margin: [0, 0, 0, 20] },
      { text: 'Rezervačný poplatok TakeMe za sprostredkovanie', bold: true, margin: [0, 0, 0, 8] },
      ...(p.description ? [{ text: p.description, margin: [0, 0, 0, 14] as [number, number, number, number] }] : []),
      { table: { widths: ['*', 'auto'], body: [
        ['Základ dane', formatEurCentsLabel(baseCents)],
        ['Sadzba DPH', `${VAT_RATE * 100} %`],
        ['DPH', formatEurCentsLabel(vatCents)],
        [{ text: 'Spolu uhradené', bold: true }, { text: formatEurCentsLabel(paymentCents(p)), bold: true }],
      ] }, layout: 'lightHorizontalLines', margin: [0, 0, 0, 24] },
      { text: 'Spôsob úhrady: online kartou cez Stripe. Stav: uhradené.' },
      { text: `Identifikátor platby: ${p.id}`, margin: [0, 8, 0, 0] },
      { text: `Platobný príkaz: ${p.payment_intent || 'neuvedený'}`, margin: [0, 4, 0, 20] },
      { text: 'Doklad zahŕňa výhradne online rezervačný poplatok TakeMe. Cestovné platí cestujúci vodičovi osobitne; nie je súčasťou tejto faktúry. Náklad na spracovanie platby Stripe neznižuje základ dane.', fontSize: 9, color: '#526079' },
    ],
  };
  return pdfMake.createPdf(doc).getBlob();
}
export async function adminInvoicesZip(payments: InvoicePayment[], month: string, issueDates: Record<string, string>, numbers: Record<string, string>, numberingRows: InvoicePayment[] = payments) {
  const eligible = payments.filter(p => !invoiceExclusion(p));
  if (!eligible.length) throw new Error('Nie sú dostupné platby na fakturáciu.');
  const defaults = adminInvoiceNumbers(numberingRows);
  const fallback = adminInvoiceNumbers(eligible);
  const selectedNumbers = eligible.map(p => (numbers[p.id] ?? defaults[p.id] ?? fallback[p.id]).trim());
  if (new Set(selectedNumbers).size !== eligible.length) throw new Error('Čísla faktúr musia byť jedinečné.');
  const selectedById = Object.fromEntries(eligible.map((p, index) => [p.id, selectedNumbers[index]]));
  const zip = new JSZip();
  const folder = zip.folder(`Faktury-TakeMe-${month}`)!;
  for (const [i, p] of eligible.entries()) {
    const blob = await adminInvoicePdf(p, issueDates[p.id] ?? slovakPaymentDate(p.created), selectedNumbers[i]);
    folder.file(`Faktura-${selectedNumbers[i]}.pdf`, await blob.arrayBuffer());
  }
  folder.file('Prehlad-faktur.csv', invoicesCsv(eligible, issueDates, selectedById));
  folder.file('Informacie.txt', 'Faktúry sa týkajú rezervačných poplatkov TakeMe. Pred zaúčtovaním overte čísla vo vašej evidencii, dátumy a daňový režim. Export nevytvára účtovnú evidenciu ani nemení platby. Refundované platby potrebujú opravné doklady a nie sú fakturované v tomto balíku.');
  return zip.generateAsync({ type: 'blob', compression: 'STORE', mimeType: 'application/zip' });
}