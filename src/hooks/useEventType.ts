import { useState, useMemo, useCallback } from 'react';
import type { EventType } from '../types/event';
import type { Venue, SelectedSeat, SeatStatus } from '../types/venue';

const DEFAULT_EVENT_TYPES: EventType[] = [
  {
    id: 'default',
    name: 'Default',
    description: 'Standard event configuration',
    color: '#6b7280',
  },
  {
    id: 'concert',
    name: 'Concert',
    description: 'Music concert event',
    color: '#8b5cf6',
    priceMultipliers: { 1: 1.2, 2: 1.1, 3: 1.0, 4: 0.9 },
  },
  {
    id: 'sports',
    name: 'Sports',
    description: 'Sports event',
    color: '#3b82f6',
    priceMultipliers: { 1: 1.3, 2: 1.2, 3: 1.1, 4: 1.0 },
  },
  {
    id: 'theater',
    name: 'Theater',
    description: 'Theater performance',
    color: '#10b981',
    priceMultipliers: { 1: 1.1, 2: 1.0, 3: 0.95, 4: 0.9 },
  },
  {
    id: 'conference',
    name: 'Conference',
    description: 'Business conference',
    color: '#f59e0b',
    priceMultipliers: { 1: 0.9, 2: 0.85, 3: 0.8, 4: 0.75 },
  },
];

const STORAGE_KEY = 'event-types';
const SELECTED_EVENT_TYPE_KEY = 'selected-event-type';

export function useEventType() {
  const [eventTypes, setEventTypes] = useState<EventType[]>(() => {
    try {
      const stored = localStorage.getItem(STORAGE_KEY);
      if (stored) {
        return JSON.parse(stored);
      }
    } catch (error) {
      console.warn('Failed to load event types from localStorage', error);
    }
    localStorage.setItem(STORAGE_KEY, JSON.stringify(DEFAULT_EVENT_TYPES));
    return DEFAULT_EVENT_TYPES;
  });

  const [selectedEventTypeId, setSelectedEventTypeId] = useState<string | null>(() => {
    try {
      return localStorage.getItem(SELECTED_EVENT_TYPE_KEY);
    } catch {
      return null;
    }
  });

  const selectedEventType = useMemo(
    () => eventTypes.find((et) => et.id === selectedEventTypeId) || eventTypes[0],
    [eventTypes, selectedEventTypeId]
  );

  const updateEventTypes = useCallback((updated: EventType[]) => {
    setEventTypes(updated);
    localStorage.setItem(STORAGE_KEY, JSON.stringify(updated));
  }, []);

  const selectEventType = useCallback((eventTypeId: string | null) => {
    setSelectedEventTypeId(eventTypeId);
    if (eventTypeId) {
      localStorage.setItem(SELECTED_EVENT_TYPE_KEY, eventTypeId);
    } else {
      localStorage.removeItem(SELECTED_EVENT_TYPE_KEY);
    }
  }, []);

  const applyEventTypeToSeats = useCallback(
    (venue: Venue): Venue => {
      if (!selectedEventTypeId || selectedEventTypeId === 'default') {
        return venue;
      }

      const eventType = eventTypes.find((et) => et.id === selectedEventTypeId);
      if (!eventType) return venue;

      const modifiedVenue: Venue = {
        ...venue,
        sections: venue.sections.map((section) => ({
          ...section,
            rows: section.rows.map((row) => ({
              ...row,
              seats: row.seats.map((seat) => {
                const statusOverride = eventType.seatStatusOverrides?.[seat.id];
              const newStatus = statusOverride || seat.status;

              return {
                ...seat,
                status: newStatus as SeatStatus,
                priceTier: seat.priceTier,
              };
            }),
          })),
        })),
      };

      return modifiedVenue;
    },
    [eventTypes, selectedEventTypeId]
  );

  const getSeatPrice = useCallback(
    (seat: SelectedSeat): number => {
      const basePrices: Record<number, number> = {
        1: 150,
        2: 100,
        3: 75,
        4: 50,
      };

      const basePrice = basePrices[seat.priceTier] || 50;
      const multiplier = selectedEventType?.priceMultipliers?.[seat.priceTier] || 1;
      return Math.round(basePrice * multiplier);
    },
    [selectedEventType]
  );

  return {
    eventTypes,
    selectedEventType,
    selectedEventTypeId,
    updateEventTypes,
    selectEventType,
    applyEventTypeToSeats,
    getSeatPrice,
  };
}

