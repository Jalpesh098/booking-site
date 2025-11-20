import React from 'react';
import type { SelectedSeat } from '../types/venue';

interface SeatTooltipProps {
  seat: SelectedSeat;
  x: number;
  y: number;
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

export function SeatTooltip({ seat, x, y }: SeatTooltipProps) {
  const price = PRICE_TIERS[seat.priceTier] || PRICE_TIERS[4];
  const statusLabel = STATUS_LABELS[seat.status] || seat.status;

  const tooltipWidth = 160;
  const tooltipHeight = 80;
  const offset = 15;
  
  let left = x + offset;
  let top = y - offset;
  let transform = 'translateY(-100%)';
  let arrowStyle: React.CSSProperties = {
    left: '16px',
    top: '100%',
    marginLeft: '-4px',
  };

  if (typeof window !== 'undefined') {
    const maxX = window.innerWidth - tooltipWidth - 10;
    if (left > maxX) {
      left = x - tooltipWidth - offset;
      arrowStyle = {
        right: '16px',
        top: '100%',
        marginLeft: '0',
      };
    }
    
    if (top < tooltipHeight) {
      top = y + offset;
      transform = 'translateY(0)';
      arrowStyle = {
        ...arrowStyle,
        top: 'auto',
        bottom: '100%',
        transform: 'rotate(180deg)',
      };
    }
  }

  return (
    <div
      className="absolute pointer-events-none z-50 bg-gray-900 dark:bg-gray-800 text-white text-xs rounded-lg shadow-lg p-2 min-w-[160px] border border-gray-700"
      style={{
        left: `${left}px`,
        top: `${top}px`,
        transform: transform,
      }}
    >
      <div className="font-semibold mb-1">{seat.sectionLabel}</div>
      <div className="text-gray-300 space-y-0.5">
        <div>Row {seat.rowIndex}, Seat {seat.col}</div>
        <div className="capitalize">{statusLabel}</div>
        <div className="font-semibold text-white">${price}</div>
      </div>
      <div
        className="absolute w-0 h-0 border-l-4 border-r-4 border-t-4 border-transparent border-t-gray-900 dark:border-t-gray-800"
        style={arrowStyle}
      />
    </div>
  );
}

