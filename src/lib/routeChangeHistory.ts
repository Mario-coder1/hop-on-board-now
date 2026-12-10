import { parseDbTimestamp } from '@/lib/datetime';

export type RouteChange = { changed_at: string; action: 'changed' | 'restored' };

export function routeChanges(value: unknown): RouteChange[] {
  if (!Array.isArray(value)) return [];
  return value.filter((entry): entry is RouteChange =>
    !!entry && typeof entry.changed_at === 'string' && !!parseDbTimestamp(entry.changed_at) &&
    (entry.action === 'changed' || entry.action === 'restored')
  ).sort((a, b) => parseDbTimestamp(b.changed_at)!.getTime() - parseDbTimestamp(a.changed_at)!.getTime());
}