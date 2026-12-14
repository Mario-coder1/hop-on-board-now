import { Users } from 'lucide-react';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';

export default function BookingSeatSelector({ count, onChange, available, loading }: {
  count: number; onChange: (count: number) => void; available: number; loading: boolean;
}) {
  const invalid = !Number.isSafeInteger(count) || count < 1 || count > available;
  return <div className="mb-4 rounded-xl border border-border bg-muted/30 p-3">
    <Label htmlFor="booking-seats" className="flex items-center gap-2"><Users className="h-4 w-4" />Počet cestujúcich / miest</Label>
    <Input id="booking-seats" type="number" min={1} max={available || undefined} step={1}
      value={Number.isNaN(count) ? '' : count} onChange={e => onChange(e.target.value === '' ? NaN : Number(e.target.value))}
      aria-invalid={!loading && invalid} aria-describedby="booking-seats-info" className="mt-2" />
    <p id="booking-seats-info" className="mt-2 text-xs text-muted-foreground">Počet zahŕňa aj teba. Všetci nastupujete a vystupujete spolu.</p>
    <p className="mt-1 text-xs text-muted-foreground">{loading ? 'Overujem voľné miesta na vašom úseku…' : `Voľné miesta na vašom úseku: ${available}`}</p>
    {!loading && invalid && <p role="alert" className="mt-2 text-sm text-destructive">Vyber celé číslo od 1 do {available}. Pre celú skupinu musí byť dosť voľných miest.</p>}
  </div>;
}