import { cleanup, fireEvent, render, screen } from '@testing-library/react';
import { MemoryRouter, Route, Routes } from 'react-router-dom';
import { afterEach, describe, expect, it } from 'vitest';
import RouteChangeHistory from './RouteChangeHistory';

afterEach(cleanup);

describe('route history expansion', () => {
  it('expands and collapses without activating the containing ride card', () => {
    let openedRide = false;
    render(<MemoryRouter><Routes><Route path="/" element={<div onClick={() => { openedRide = true; }}><RouteChangeHistory history={[
      { changed_at: '2026-12-10T12:00:00Z', action: 'changed' },
      { changed_at: '2026-12-10T12:30:00Z', action: 'changed' },
    ]} /></div>} /></Routes></MemoryRouter>);
    const toggle = screen.getByRole('button', { name: 'História zmien trasy (2)' });
    fireEvent.click(toggle);
    expect(toggle).toHaveAttribute('aria-expanded', 'true');
    expect(screen.getByRole('list', { name: 'História zmien trasy' }).children).toHaveLength(2);
    expect(openedRide).toBe(false);
    fireEvent.click(toggle);
    expect(toggle).toHaveAttribute('aria-expanded', 'false');
    expect(screen.queryByRole('list', { name: 'História zmien trasy' })).toBeNull();
    expect(openedRide).toBe(false);
  });
});