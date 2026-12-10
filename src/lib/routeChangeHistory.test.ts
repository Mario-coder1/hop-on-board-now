import { describe, expect, it } from 'vitest';
import { routeChanges } from './routeChangeHistory';

describe('route change history', () => {
  it('shows all recorded changes newest first, including return to the original route', () => {
    const earlier = { changed_at: '2026-12-10T12:00:00Z', action: 'changed' };
    const later = { changed_at: '2026-12-10T12:30:00Z', action: 'restored' };
    expect(routeChanges([earlier, later])).toEqual([later, earlier]);
  });
  it('never invents timestamps for older unrecorded changes', () => {
    expect(routeChanges(null)).toEqual([]);
    expect(routeChanges([{ action: 'changed' }, { changed_at: 'invalid', action: 'changed' }])).toEqual([]);
  });
  it('does not mutate the persisted history when ordering it', () => {
    const entries = [{ changed_at: '2026-12-10T12:00:00Z', action: 'changed' }, { changed_at: '2026-12-10T12:30:00Z', action: 'changed' }];
    routeChanges(entries);
    expect(entries[0].changed_at).toBe('2026-12-10T12:00:00Z');
  });
});