import type { SelectedSeat } from '../types/venue';

interface SeatDetailsProps {
  seat: SelectedSeat | null;
  getSeatPrice?: (seat: SelectedSeat) => number;
}

const PRICE_TIERS: Record<number, number> = {
  1: 150,
  2: 100,
  3: 75,
  4: 50,
};

const STATUS_LABELS: Record<string, string> = {
  available: 'Available',
  reserved: 'Reserved',
  sold: 'Sold',
  held: 'Held',
};

export function SeatDetails({ seat, getSeatPrice }: SeatDetailsProps) {
  if (!seat) {
    return (
      <div className="p-4 bg-gray-50 dark:bg-gray-800 rounded-lg border border-gray-200 dark:border-gray-700 transition-colors">
        <p className="text-gray-500 dark:text-gray-400 text-sm">Click or focus on a seat to view details</p>
      </div>
    );
  }

  const price = getSeatPrice ? getSeatPrice(seat) : (PRICE_TIERS[seat.priceTier] || PRICE_TIERS[4]);
  const statusLabel = STATUS_LABELS[seat.status] || seat.status;

  return (
    <div className="p-4 bg-white dark:bg-gray-800 rounded-lg border border-gray-200 dark:border-gray-700 shadow-sm transition-colors">
      <h3 className="font-semibold text-lg mb-3 text-gray-900 dark:text-gray-100">Seat Details</h3>
      <dl className="grid grid-cols-2 gap-2 text-sm">
        <dt className="font-medium text-gray-600 dark:text-gray-400">Section:</dt>
        <dd className="text-gray-900 dark:text-gray-100">{seat.sectionLabel}</dd>

        <dt className="font-medium text-gray-600 dark:text-gray-400">Row:</dt>
        <dd className="text-gray-900 dark:text-gray-100">{seat.rowIndex}</dd>

        <dt className="font-medium text-gray-600 dark:text-gray-400">Seat:</dt>
        <dd className="text-gray-900 dark:text-gray-100">{seat.col}</dd>

        <dt className="font-medium text-gray-600 dark:text-gray-400">Status:</dt>
        <dd className="text-gray-900 dark:text-gray-100 capitalize">{statusLabel}</dd>

        <dt className="font-medium text-gray-600 dark:text-gray-400">Price Tier:</dt>
        <dd className="text-gray-900 dark:text-gray-100">{seat.priceTier}</dd>

        <dt className="font-medium text-gray-600 dark:text-gray-400">Price:</dt>
        <dd className="text-gray-900 dark:text-gray-100 font-semibold">${price}</dd>
      </dl>
    </div>
  );
}

