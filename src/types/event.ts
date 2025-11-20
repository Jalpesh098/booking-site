import type { SeatStatus } from './venue';

export interface EventType {
  id: string;
  name: string;
  description?: string;
  color: string;
  seatStatusOverrides?: Record<string, SeatStatus>;
  priceMultipliers?: Record<number, number>;
}

export interface Event {
  id: string;
  eventTypeId: string;
  name: string;
  date: string;
  time: string;
  venueId: string;
  seatStatusOverrides?: Record<string, SeatStatus>;
}

