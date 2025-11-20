import { useRef, useEffect, memo } from 'react';
import type { Seat } from '../types/venue';

interface SeatProps {
  seat: Seat;
  sectionId: string;
  sectionLabel: string;
  rowIndex: number;
  isSelected: boolean;
  isFocused: boolean;
  seatSize?: number;
  heatMapEnabled?: boolean;
  onClick: (e: React.MouseEvent) => void;
  onFocus: () => void;
  onBlur: () => void;
  onKeyDown: (e: React.KeyboardEvent) => void;
  onMouseEnter?: (e: React.MouseEvent) => void;
  onMouseMove?: (e: React.MouseEvent) => void;
  onMouseLeave?: () => void;
}

const DEFAULT_SEAT_SIZE = 12;
export const PRICE_TIERS: Record<number, { price: number; color: string }> = {
  1: { price: 150, color: '#3b82f6' }, // Blue
  2: { price: 100, color: '#10b981' }, // Green
  3: { price: 75, color: '#f59e0b' },  // Orange
  4: { price: 50, color: '#6b7280' },  // Gray
};

const STATUS_COLORS: Record<string, string> = {
  available: '#d1d5db',
  reserved: '#fbbf24',
  sold: '#dc2626', // darker red to match legend dot
  held: '#a78bfa',
};

function SeatComponentInner({
  seat,
  sectionLabel,
  rowIndex,
  isSelected,
  isFocused,
  seatSize = DEFAULT_SEAT_SIZE,
  heatMapEnabled = false,
  onClick,
  onFocus,
  onBlur,
  onKeyDown,
  onMouseEnter,
  onMouseMove,
  onMouseLeave,
}: SeatProps) {
  const seatRef = useRef<SVGCircleElement>(null);

  useEffect(() => {
    if (isFocused && seatRef.current) {
      seatRef.current.focus();
    }
  }, [isFocused]);

  const isAvailable = seat.status === 'available';
  const priceInfo = PRICE_TIERS[seat.priceTier] || PRICE_TIERS[4];
  const statusColor = STATUS_COLORS[seat.status] || STATUS_COLORS.available;

  const heatMapColor = heatMapEnabled && seat.status === 'available' ? priceInfo.color : null;

  const fillColor = isSelected
    ? '#8b5cf6' // Purple for selected
    : isFocused
    ? '#60a5fa' // Light blue for focused
    : heatMapColor ?? statusColor;

  const seatShadow = isSelected
    ? 'drop-shadow(0 2px 4px rgba(106,90,205,0.65))'
    : 'drop-shadow(0 1px 2px rgba(15,23,42,0.4))';

  const ariaLabel = `${sectionLabel}, Row ${rowIndex}, Seat ${seat.col}, ${
    isAvailable ? 'Available' : seat.status
  }, $${priceInfo.price}`;

  const strokeWidth = isSelected || isFocused 
    ? Math.max(1.5, seatSize / 6) 
    : Math.max(0.5, seatSize / 12);

  const strokeColor = isSelected || isFocused ? '#1e40af' : '#374151';

  const showCheckmark = isSelected && seatSize >= 8;

  const checkmarkSize = seatSize * 0.5;
  const checkmarkPath = `M ${seat.x - checkmarkSize * 0.4} ${seat.y} 
                         L ${seat.x - checkmarkSize * 0.1} ${seat.y + checkmarkSize * 0.3} 
                         L ${seat.x + checkmarkSize * 0.4} ${seat.y - checkmarkSize * 0.3}`;

  return (
    <g>
      <circle
        ref={seatRef}
        cx={seat.x}
        cy={seat.y}
        r={seatSize}
        fill={fillColor}
        stroke={strokeColor}
        strokeWidth={strokeWidth}
        opacity={seat.status === 'sold' ? 0.5 : 1}
        style={{ filter: seatShadow }}
        className="cursor-pointer hover:opacity-80 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-offset-2 dark:focus:ring-offset-gray-800"
        tabIndex={isAvailable ? 0 : -1}
        aria-label={ariaLabel}
        aria-pressed={isSelected}
        role="button"
        onClick={onClick}
        onFocus={onFocus}
        onBlur={onBlur}
        onKeyDown={onKeyDown}
        onMouseEnter={onMouseEnter}
        onMouseMove={onMouseMove}
        onMouseLeave={onMouseLeave}
      />
      {showCheckmark && (
        <path
          d={checkmarkPath}
          stroke="white"
          strokeWidth={Math.max(1.5, seatSize / 5)}
          strokeLinecap="round"
          strokeLinejoin="round"
          fill="none"
          opacity={seat.status === 'sold' ? 0.5 : 1}
          pointerEvents="none"
        />
      )}
      {isSelected && !showCheckmark && seatSize >= 4 && (
        <circle
          cx={seat.x}
          cy={seat.y}
          r={seatSize * 0.3}
          fill="white"
          opacity={seat.status === 'sold' ? 0.5 : 0.9}
          pointerEvents="none"
        />
      )}
    </g>
  );
}

export const SeatComponent = memo(SeatComponentInner, (prevProps, nextProps) => {
  const propsEqual = 
    prevProps.seat.id === nextProps.seat.id &&
    prevProps.seat.x === nextProps.seat.x &&
    prevProps.seat.y === nextProps.seat.y &&
    prevProps.seat.status === nextProps.seat.status &&
    prevProps.seat.priceTier === nextProps.seat.priceTier &&
    prevProps.isSelected === nextProps.isSelected &&
    prevProps.isFocused === nextProps.isFocused &&
    prevProps.seatSize === nextProps.seatSize &&
    prevProps.sectionId === nextProps.sectionId &&
    prevProps.sectionLabel === nextProps.sectionLabel &&
    prevProps.rowIndex === nextProps.rowIndex &&
    prevProps.heatMapEnabled === nextProps.heatMapEnabled;
  
  return propsEqual;
});

