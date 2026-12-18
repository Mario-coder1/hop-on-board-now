import { useState } from 'react';
import { Card, CardHeader, CardTitle, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { ISSUER } from '@/lib/invoice';
import { adminInvoiceNumbers, invoiceExclusion, slovakPaymentDate, paymentCents, type InvoicePayment } from '@/lib/adminInvoices';
import { formatEurCentsLabel } from '@/lib/money';
import { deliverFile } from '@/lib/deliverFile';
import { useToast } from '@/hooks/use-toast';

export default function AdminInvoiceGenerator({ rows, numberingRows = rows, month }: { rows: InvoicePayment[]; numberingRows?: InvoicePayment[]; month: string }) {
  const { toast } = useToast();
  const [issueDates, setIssueDates] = useState<Record<string, string>>({});
  const [numbers, setNumbers] = useState<Record<string, string>>({});
  const [confirmed, setConfirmed] = useState(false);
  const [busy, setBusy] = useState(false);
  const [ready, setReady] = useState<{ blob: Blob; name: string } | null>(null);
  const eligible = rows.filter(p => !invoiceExclusion(p));
  const defaultNumbers = adminInvoiceNumbers(numberingRows);
  const invoiceNumber = (payment: InvoicePayment) => numbers[payment.id] ?? defaultNumbers[payment.id] ?? adminInvoiceNumbers([payment])[payment.id];
  const generate = async (payment?: InvoicePayment) => {
    setBusy(true); setReady(null);
    try {
      const { adminInvoicePdf, adminInvoicesZip } = await import('@/lib/adminInvoicePdf');
      const blob = payment
        ? await adminInvoicePdf(payment, issueDates[payment.id] ?? slovakPaymentDate(payment.created), invoiceNumber(payment))
        : await adminInvoicesZip(rows, month, issueDates, numbers, numberingRows);
      setReady({ blob, name: payment ? `Faktura-${invoiceNumber(payment)}.pdf` : `Faktury-TakeMe-${month}.zip` });
    } catch (e) {
      toast({ title: 'Faktúry sa nepodarilo pripraviť', description: (e as Error).message, variant: 'destructive' });
    } finally { setBusy(false); }
  };
  return <Card>
    <CardHeader><CardTitle>Generovať faktúry</CardTitle></CardHeader>
    <CardContent className="space-y-4">
      <p className="text-sm text-muted-foreground">Za každú prijatú platbu pripravíš samostatnú faktúru s rozpisom základu dane a DPH. ZIP obsahuje všetky PDF v jednom priečinku a súhrn CSV. Držané platby sa nefakturujú.</p>
      <div className="rounded-lg border p-3 text-sm">{ISSUER.name} · {ISSUER.address}<br />IČO {ISSUER.ico} · DIČ {ISSUER.dic} · IČ DPH {ISSUER.icDph} · DPH 23 %</div>
      <p className="text-xs text-muted-foreground">Každá faktúra má vlastný dátum vyhotovenia, predvolene podľa prijatia danej platby v slovenskom čase. Skontroluj ho podľa účtovnej evidencie; pri novom vystavení zadaj skutočný deň vyhotovenia. Dátum prijatia platby a daňovej povinnosti sa nemení.</p>
      <p className="text-xs text-muted-foreground">Čísla faktúr sú iba číslice v postupnosti za kalendárny rok, napríklad 20260001, 20260002. Ak už má platba vystavenú faktúru, skontroluj alebo oprav jej pôvodné číslo. Export čísla ani faktúry neukladá do účtovnej evidencie.</p>
      <div className="space-y-3">
        {rows.map(p => {
          const reason = invoiceExclusion(p);
          return <div key={p.id} className="rounded-lg border p-3 space-y-2">
            <p className="text-sm font-medium break-words">{p.customer_name || 'Meno v platbe neuvedené'} · {slovakPaymentDate(p.created)} · {formatEurCentsLabel(paymentCents(p), p.currency)}</p>
            {reason ? <p className="text-sm text-muted-foreground">Vynechané: {reason}</p> : <>
              <Label htmlFor={`invoice-${p.id}`}>Číslo faktúry pre platbu {p.id}</Label>
              <Input id={`invoice-${p.id}`} inputMode="numeric" pattern="[0-9]*" maxLength={20} value={invoiceNumber(p)} onChange={e => { setNumbers(prev => ({ ...prev, [p.id]: e.target.value })); setReady(null); }} />
              <Label htmlFor={`invoice-date-${p.id}`}>Dátum vyhotovenia pre platbu {p.id}</Label>
              <Input id={`invoice-date-${p.id}`} type="date" min={slovakPaymentDate(p.created)} value={issueDates[p.id] ?? slovakPaymentDate(p.created)} onChange={e => { setIssueDates(prev => ({ ...prev, [p.id]: e.target.value })); setReady(null); }} />
              <Button variant="outline" disabled={!confirmed || busy} onClick={() => generate(p)}>Pripraviť PDF</Button>
            </>}
          </div>;
        })}
      </div>
      <label className="flex items-start gap-2 text-sm">
        <input type="checkbox" className="mt-1" checked={confirmed} onChange={e => { setConfirmed(e.target.checked); setReady(null); }} />
        <span>Potvrdzujem firemné údaje, DPH, dátumy vyhotovenia a čísla podľa svojej účtovnej evidencie.</span>
      </label>
      <div className="flex flex-wrap gap-3">
        <Button disabled={!confirmed || busy || !eligible.length} onClick={() => generate()}>{busy ? 'Pripravujem…' : `Pripraviť všetky faktúry (${eligible.length}) do ZIP-u`}</Button>
        {ready && <Button variant="outline" onClick={() => deliverFile(ready.blob, ready.name).catch(e => toast({ title: 'Sťahovanie zlyhalo', description: e.message, variant: 'destructive' }))}>Stiahnuť {ready.name.endsWith('.zip') ? 'ZIP' : 'PDF'}</Button>}
      </div>
      {!eligible.length && <p className="text-sm text-muted-foreground">Žiadne platby vhodné na tento export. Refundácie vyžadujú opravné doklady; platby nad 100 € úplné údaje odberateľa. Tieto doklady tu zatiaľ nie sú podporované.</p>}
      <p className="text-xs text-muted-foreground">Pred zaúčtovaním nechaj podklady skontrolovať účtovníkom. Generovanie neúčtuje, nerefunduje ani nemení platby. Na telefóne môže sťahovanie otvoriť ponuku „Uložiť do Súborov“.</p>
    </CardContent>
  </Card>;
}