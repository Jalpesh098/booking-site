import { useState } from 'react';
import type { SelectedSeat } from '../types/venue';
import { findAdjacentSeats } from '../utils/findAdjacentSeats';

interface MapControlsProps {
  allSeats: SelectedSeat[];
  selectedSeats: SelectedSeat[];
  onSelectSeats: (seats: SelectedSeat[]) => void;
  maxSelections: number;
  onSeatsFound?: (seats: SelectedSeat[]) => void;
}

export function MapControls({
  allSeats,
  selectedSeats,
  onSelectSeats,
  maxSelections,
  onSeatsFound,
}: MapControlsProps) {
  const [adjacentCount, setAdjacentCount] = useState(2);

  const handleFindAdjacent = () => {
    const availableSlots = maxSelections - selectedSeats.length;
    const countToFind = Math.min(adjacentCount, availableSlots);
    
    if (countToFind <= 0) {
      alert(`You can only select ${maxSelections} seats total. Please remove some selections first.`);
      return;
    }

    const found = findAdjacentSeats(allSeats, countToFind);
    if (found) {
      const newSelection = [...selectedSeats];
      for (const seat of found) {
        if (newSelection.length < maxSelections && !newSelection.some((s) => s.id === seat.id)) {
          newSelection.push(seat);
        }
      }
      onSelectSeats(newSelection);
      onSeatsFound?.(found);
    } else {
      alert(`No group of ${countToFind} adjacent seats found. Try a smaller number.`);
    }
  };

  return (
    <div className="p-3 bg-white dark:bg-gray-800 border-b border-gray-200 dark:border-gray-700 rounded-t-lg">
      <div className="flex flex-wrap gap-3 items-center justify-end">
        <div className="flex items-center gap-2">
          <label htmlFor="adjacent-count" className="text-sm text-gray-700 dark:text-gray-300">
            Find
          </label>
          <input
            id="adjacent-count"
            type="number"
            min="1"
            max={maxSelections}
            value={adjacentCount}
            onChange={(e) => setAdjacentCount(Math.max(1, Math.min(maxSelections, parseInt(e.target.value) || 1)))}
            className="w-16 px-2 py-1 text-sm border border-gray-300 dark:border-gray-600 rounded bg-white dark:bg-gray-700 text-gray-900 dark:text-gray-100 focus:outline-none focus:ring-2 focus:ring-blue-500"
          />
          <label htmlFor="adjacent-count" className="text-sm text-gray-700 dark:text-gray-300">
            adjacent
          </label>
        </div>
        <button
          onClick={handleFindAdjacent}
          className="px-4 py-2 rounded-md text-sm font-medium bg-green-600 text-white hover:bg-green-700 transition-colors focus:outline-none focus:ring-2 focus:ring-green-500 focus:ring-offset-2 dark:focus:ring-offset-gray-800"
          aria-label={`Find ${adjacentCount} adjacent seats`}
        >
          Find
        </button>
      </div>
    </div>
  );
}

