import { useState, useRef, useEffect } from 'react';
import type { SelectedSeat } from '../types/venue';

interface SelectionPopoverProps {
  selectedSeats: SelectedSeat[];
  maxSelections: number;
  onClear: () => void;
  getSeatPrice?: (seat: SelectedSeat) => number;
}

const PRICE_TIERS: Record<number, number> = {
  1: 150,
  2: 100,
  3: 75,
  4: 50,
};

export function SelectionPopover({
  selectedSeats,
  maxSelections,
  onClear,
  getSeatPrice,
}: SelectionPopoverProps) {
  const [isOpen, setIsOpen] = useState(false);
  const popoverRef = useRef<HTMLDivElement>(null);
  const buttonRef = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    if (selectedSeats.length === 0) {
      setIsOpen(false);
    }
  }, [selectedSeats.length]);

  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (
        popoverRef.current &&
        buttonRef.current &&
        !popoverRef.current.contains(event.target as Node) &&
        !buttonRef.current.contains(event.target as Node)
      ) {
        setIsOpen(false);
      }
    };

    if (isOpen) {
      document.addEventListener('mousedown', handleClickOutside);
      return () => {
        document.removeEventListener('mousedown', handleClickOutside);
      };
    }
  }, [isOpen]);

  const subtotal = selectedSeats.reduce((sum, seat) => {
    const price = getSeatPrice ? getSeatPrice(seat) : (PRICE_TIERS[seat.priceTier] || PRICE_TIERS[4]);
    return sum + price;
  }, 0);

  const remaining = maxSelections - selectedSeats.length;

  return (
    <div className="relative">
      <button
        ref={buttonRef}
        onClick={() => setIsOpen(!isOpen)}
        className="relative px-4 py-2 rounded-md text-sm font-medium bg-blue-600 text-white hover:bg-blue-700 transition-colors focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-offset-2 dark:focus:ring-offset-gray-800 flex items-center gap-2"
        aria-label={isOpen ? 'Hide selected seats summary' : 'Show selected seats summary'}
        aria-expanded={isOpen}
      >
        <span>My Tickets</span>
        {selectedSeats.length > 0 && (
          <span className="bg-white text-blue-600 rounded-full w-6 h-6 flex items-center justify-center text-xs font-bold">
            {selectedSeats.length}
          </span>
        )}
      </button>

      {isOpen && (
        <div
          ref={popoverRef}
          className="absolute right-0 mt-2 w-80 bg-white dark:bg-gray-800 rounded-lg shadow-lg border border-gray-200 dark:border-gray-700 z-50 transition-colors"
          style={{ maxHeight: '80vh' }}
        >
          <div className="p-4">
            <div className="flex justify-between items-center mb-3">
              <h3 className="font-semibold text-lg text-gray-900 dark:text-gray-100">My Tickets</h3>
              {selectedSeats.length > 0 && (
                <button
                  onClick={() => {
                    onClear();
                    setIsOpen(false);
                  }}
                  className="text-sm text-red-600 dark:text-red-400 hover:text-red-700 dark:hover:text-red-300 underline focus:outline-none focus:ring-2 focus:ring-red-500 focus:ring-offset-2 dark:focus:ring-offset-gray-800 rounded transition-colors"
                  aria-label="Clear all selected seats"
                >
                  Clear All
                </button>
              )}
            </div>

            <div className="mb-3">
              <p className="text-sm text-gray-600 dark:text-gray-400">
                {selectedSeats.length} of {maxSelections} seats selected
                {remaining > 0 && (
                  <span className="ml-2 text-gray-500 dark:text-gray-500">({remaining} remaining)</span>
                )}
              </p>
            </div>

            {selectedSeats.length > 0 ? (
              <>
                <div className="max-h-64 overflow-y-auto mb-3 space-y-1">
                  {selectedSeats.map((seat) => {
                    const price = getSeatPrice ? getSeatPrice(seat) : (PRICE_TIERS[seat.priceTier] || PRICE_TIERS[4]);
                    return (
                      <div
                        key={seat.id}
                        className="flex justify-between items-center p-2 bg-gray-50 dark:bg-gray-700 rounded text-sm transition-colors"
                      >
                        <span className="text-gray-700 dark:text-gray-300">
                          {seat.sectionLabel} - Row {seat.rowIndex}, Seat {seat.col}
                        </span>
                        <span className="font-medium text-gray-900 dark:text-gray-100">${price}</span>
                      </div>
                    );
                  })}
                </div>
                <div className="border-t border-gray-200 dark:border-gray-700 pt-3 transition-colors">
                  <div className="flex justify-between items-center mb-3">
                    <span className="font-semibold text-gray-900 dark:text-gray-100">Subtotal:</span>
                    <span className="font-bold text-lg text-gray-900 dark:text-gray-100">${subtotal}</span>
                  </div>
                  <button
                    className="w-full px-4 py-2 bg-blue-600 text-white rounded-md hover:bg-blue-700 transition-colors font-medium focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-offset-2 dark:focus:ring-offset-gray-800"
                    onClick={() => setIsOpen(false)}
                  >
                    Get Tickets
                  </button>
                </div>
              </>
            ) : (
              <p className="text-sm text-gray-500 dark:text-gray-400">No seats selected yet</p>
            )}
          </div>
        </div>
      )}
    </div>
  );
}

