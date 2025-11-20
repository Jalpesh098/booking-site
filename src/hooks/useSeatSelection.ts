import { useState, useEffect, useCallback } from 'react';
import type { SelectedSeat } from '../types/venue';

const STORAGE_KEY = 'seat-selection';
const MAX_SELECTIONS = 8;

export type ToggleSeatResult = 'selected' | 'deselected' | 'limit' | 'unavailable';

export function useSeatSelection() {
  const [selectedSeats, setSelectedSeats] = useState<SelectedSeat[]>(() => {
    try {
      const stored = localStorage.getItem(STORAGE_KEY);
      if (stored) {
        return JSON.parse(stored) as SelectedSeat[];
      }
    } catch (error) {
      console.warn('Failed to load seat selection from localStorage', error);
    }
    return [];
  });

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(selectedSeats));
    } catch (error) {
      console.warn('Failed to save seat selection to localStorage', error);
    }
  }, [selectedSeats]);

  const toggleSeat = useCallback(
    (seat: SelectedSeat): ToggleSeatResult => {
      let outcome: ToggleSeatResult = 'limit';
      setSelectedSeats((prev) => {
        const index = prev.findIndex((s) => s.id === seat.id);
        if (index >= 0) {
          outcome = 'deselected';
          return prev.filter((s) => s.id !== seat.id);
        } else {
          if (prev.length >= MAX_SELECTIONS) {
            outcome = 'limit';
            return prev;
          }
          if (seat.status !== 'available') {
            outcome = 'unavailable';
            return prev;
          }
          outcome = 'selected';
          return [...prev, seat];
        }
      });
      return outcome;
    },
    []
  );

  const clearSelection = useCallback(() => {
    setSelectedSeats([]);
  }, []);

  const isSelected = useCallback(
    (seatId: string) => {
      return selectedSeats.some((s) => s.id === seatId);
    },
    [selectedSeats]
  );

  const canSelectMore = selectedSeats.length < MAX_SELECTIONS;

  return {
    selectedSeats,
    setSelectedSeats,
    toggleSeat,
    clearSelection,
    isSelected,
    canSelectMore,
    maxSelections: MAX_SELECTIONS,
  };
}

