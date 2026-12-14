import { describe, expect, it } from 'vitest';
import { bookingSeatCount, groupBookingTotals } from '../../supabase/functions/_shared/groupBooking';
import { computeRidePrice } from './ridePricing';

describe('Group booking rules', () => {
  it('requires a positive whole number of people', () => {
    for (const value of [0, -1, 1.5, NaN, Infinity, '', '1.5', null, true]) {
      expect(() => bookingSeatCount(value)).toThrow();
    }
    expect(bookingSeatCount('3')).toBe(3);
    expect(bookingSeatCount()).toBe(1);
  });
  it('charges the €1 minimum for each seat, not just the booking', () => {
    expect(groupBookingTotals(5, 3)).toEqual({ cashToDriver: 15, bookingFee: 3, unitBookingFee: 1 });
  });
  it('charges 15 percent separately per seat above the minimum', () => {
    expect(groupBookingTotals(10, 3)).toEqual({ cashToDriver: 30, bookingFee: 4.5, unitBookingFee: 1.5 });
  });
  it('waives only one seat fee, even when the party is larger', () => {
    expect(groupBookingTotals(10, 3, true)).toEqual({ cashToDriver: 30, bookingFee: 3, unitBookingFee: 1.5 });
    expect(groupBookingTotals(5, 1, true).bookingFee).toBe(0);
  });
  it('keeps driver and passenger segment totals equal', () => {
    const ride = { pricePerSeat: 10, origin: [17,48] as [number,number], destination: [19,48] as [number,number],
      pickup: [17,48] as [number,number], dropoff: [18,48] as [number,number], routePolyline: '[[17,48],[18,48],[19,48]]', seatsCount: 3 };
    const driver = computeRidePrice(ride);
    const passenger = computeRidePrice({ ...ride, freeSeat: true });
    expect(driver.cashToDriver).toBe(15);
    expect(passenger.cashToDriver).toBe(15);
    expect(driver.bookingFee).toBe(3);
    expect(passenger.bookingFee).toBe(2);
  });
  it('multiplies rounded unit fare without accumulating fractional cents', () => {
    expect(groupBookingTotals(7.01, 3).cashToDriver).toBe(21.03);
    expect(groupBookingTotals(7.01, 3).bookingFee).toBe(3.15);
  });
});