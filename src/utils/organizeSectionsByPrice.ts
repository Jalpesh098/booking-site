import type { Venue, Section, Row, Seat } from '../types/venue';

const PRICE_TIER_AMOUNTS: Record<number, number> = {
  1: 150,
  2: 100,
  3: 75,
  4: 50,
};

/**
 * Reorganizes venue sections so that each section contains only seats of the same price tier.
 * Seats are arranged in a clean, organized grid layout that fits within the viewport.
 */
export function organizeSectionsByPrice(venue: Venue): Venue {
  const seatsByPriceTier: Record<number, Seat[]> = {};

  venue.sections.forEach((section) => {
    section.rows.forEach((row) => {
      row.seats.forEach((seat) => {
        if (!seatsByPriceTier[seat.priceTier]) {
          seatsByPriceTier[seat.priceTier] = [];
        }
        seatsByPriceTier[seat.priceTier].push(seat);
      });
    });
  });

  const newSections: Section[] = [];
  const priceTiers = Object.keys(seatsByPriceTier)
    .map(Number)
    .sort((a, b) => a - b);

  const SEAT_SPACING = 20;
  const ROW_SPACING = 25;
  const SECTION_PADDING = 40;
  const TIER_GAP = 60;

  const totalTiers = priceTiers.length;
  
  const tierLayouts: Array<{
    priceTier: number;
    seats: Seat[];
    maxSeatsPerRow: number;
    rows: number;
    width: number;
    height: number;
  }> = [];

  priceTiers.forEach((priceTier) => {
    const tierSeats = seatsByPriceTier[priceTier];
    const totalSeats = tierSeats.length;
    const estimatedRows = Math.ceil(Math.sqrt(totalSeats * 1.2)); // Slightly wider than tall
    const maxSeatsPerRow = Math.ceil(totalSeats / estimatedRows);
    
    const width = maxSeatsPerRow * SEAT_SPACING + SECTION_PADDING * 2;
    const rows = Math.ceil(totalSeats / maxSeatsPerRow);
    const height = rows * ROW_SPACING + SECTION_PADDING * 2;

    tierLayouts.push({
      priceTier,
      seats: tierSeats,
      maxSeatsPerRow,
      rows,
      width,
      height,
    });
  });

  const totalWidth = tierLayouts.reduce((sum, layout) => sum + layout.width, 0) + 
                     (totalTiers - 1) * TIER_GAP;
  const maxHeight = Math.max(...tierLayouts.map(l => l.height), 800);

  const newMapWidth = Math.max(totalWidth, 1200);
  const newMapHeight = Math.max(maxHeight, 600);

  let currentX = SECTION_PADDING;

  tierLayouts.forEach((layout) => {
    const { priceTier, seats, maxSeatsPerRow, rows } = layout;
    const priceAmount = PRICE_TIER_AMOUNTS[priceTier] || 50;
    const tierLabel = `$${priceAmount}`;

    const rowsData: Row[] = [];
    let seatIndex = 0;

    for (let rowIdx = 0; rowIdx < rows; rowIdx++) {
      const seatsInRow: Seat[] = [];
      const seatsForThisRow = Math.min(maxSeatsPerRow, seats.length - seatIndex);

      for (let colIdx = 0; colIdx < seatsForThisRow; colIdx++) {
        const seat = seats[seatIndex];
        if (seat) {
          const x = currentX + SECTION_PADDING + colIdx * SEAT_SPACING;
          const y = SECTION_PADDING + rowIdx * ROW_SPACING;

          seatsInRow.push({
            ...seat,
            x: Math.round(x),
            y: Math.round(y),
            col: colIdx + 1,
          });
          seatIndex++;
        }
      }

      if (seatsInRow.length > 0) {
        rowsData.push({
          index: rowIdx + 1,
          seats: seatsInRow,
        });
      }
    }

    newSections.push({
      id: `T${priceTier}`,
      label: tierLabel,
      transform: {
        x: 0,
        y: 0,
        scale: 1,
      },
      rows: rowsData,
    });

    currentX += layout.width + TIER_GAP;
  });

  return {
    ...venue,
    map: {
      width: newMapWidth,
      height: newMapHeight,
    },
    sections: newSections,
  };
}

