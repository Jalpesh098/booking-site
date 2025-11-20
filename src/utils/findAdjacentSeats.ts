import type { SelectedSeat } from '../types/venue';

interface SeatPosition {
  id: string;
  x: number;
  y: number;
  sectionId: string;
  rowIndex: number;
  col: number;
  status: string;
}

/**
 * Finds N adjacent seats in the same row
 * Returns the first group of N available adjacent seats found
 */
export function findAdjacentSeats(
  allSeats: SelectedSeat[],
  count: number
): SelectedSeat[] | null {
  if (count <= 0) return null;

  const seatsByRow = new Map<string, SeatPosition[]>();

  allSeats.forEach((seat) => {
    if (seat.status !== 'available') return;

    const key = `${seat.sectionId}-${seat.rowIndex}`;
    if (!seatsByRow.has(key)) {
      seatsByRow.set(key, []);
    }
    seatsByRow.get(key)!.push({
      id: seat.id,
      x: seat.x,
      y: seat.y,
      sectionId: seat.sectionId,
      rowIndex: seat.rowIndex,
      col: seat.col,
      status: seat.status,
    });
  });

  seatsByRow.forEach((seats) => {
    seats.sort((a, b) => a.col - b.col);
  });

  for (const seats of seatsByRow.values()) {
    if (seats.length < count) continue;

    for (let i = 0; i <= seats.length - count; i++) {
      const group = seats.slice(i, i + count);
      
      let isAdjacent = true;
      for (let j = 1; j < group.length; j++) {
        if (group[j].col !== group[j - 1].col + 1) {
          isAdjacent = false;
          break;
        }
      }

      if (isAdjacent) {
        return allSeats.filter((seat) =>
          group.some((g) => g.id === seat.id)
        );
      }
    }
  }

  return null;
}

