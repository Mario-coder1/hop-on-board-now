import { useId, useState } from 'react';
import { History } from 'lucide-react';
import { formatDbDate } from '@/lib/datetime';
import { routeChanges } from '@/lib/routeChangeHistory';

export default function RouteChangeHistory({ history, liveRoute }: { history?: unknown; liveRoute?: string | null }) {
  const [open, setOpen] = useState(false);
  const id = useId();
  const changes = routeChanges(history);
  if (!changes.length && !liveRoute) return null;
  return <div className="my-3 rounded-lg border border-primary/20 bg-primary/5 p-3 text-xs" onClick={e => e.stopPropagation()}>
    <p className="flex items-center gap-2 font-semibold text-primary"><History className="h-3.5 w-3.5 shrink-0" />
      {changes[0]?.action === 'restored' ? 'Vodič obnovil pôvodnú trasu' : 'Vodič zmenil trasu'}
    </p>
    {changes.length ? <>
      <p className="mt-1 text-muted-foreground">Posledná úprava: <time dateTime={changes[0].changed_at}>{formatDbDate(changes[0].changed_at, 'd. M. yyyy · HH:mm:ss')}</time> (tvoj čas)</p>
      <button type="button" aria-expanded={open} aria-controls={id} className="mt-2 min-h-9 text-primary underline underline-offset-4" onClick={e => { e.preventDefault(); e.stopPropagation(); setOpen(!open); }}>
        História zmien trasy ({changes.length})
      </button>
      {open && <ol id={id} className="mt-2 max-h-48 space-y-2 overflow-y-auto border-t border-border pt-2" aria-label="História zmien trasy">
        {changes.map((change, index) => <li key={`${change.changed_at}-${index}`}>
          <time dateTime={change.changed_at} className="font-medium">{formatDbDate(change.changed_at, 'd. M. yyyy · HH:mm:ss')}</time>
          <span className="block text-muted-foreground">{change.action === 'restored' ? 'Návrat na pôvodnú trasu' : 'Uložená nová trasa'}</span>
        </li>)}
      </ol>}
    </> : <p className="mt-1 text-muted-foreground">Čas staršej úpravy nie je zaznamenaný. História sa ukladá odteraz.</p>}
  </div>;
}