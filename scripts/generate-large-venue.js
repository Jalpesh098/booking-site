import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

function generateLargeVenue() {
  const sections = [];
  let totalSeats = 0;
  const TARGET_SEATS = 5000;
  
  const centerX = 4000;
  const centerY = 1000;
  const fieldWidth = 1200;
  const fieldHeight = 600;
  
  const tierConfigs = [
    { innerR: 600, outerR: 1000, rows: 20, seatsPerRow: 18, prefix: '1', label: 'Lower Bowl', color: 'red' },
    { innerR: 1000, outerR: 1400, rows: 15, seatsPerRow: 20, prefix: 'C', label: 'Club Level', color: 'yellow' },
    { innerR: 1400, outerR: 1800, rows: 25, seatsPerRow: 22, prefix: '2', label: 'Mid Level', color: 'lightgreen' },
    { innerR: 1800, outerR: 2200, rows: 30, seatsPerRow: 24, prefix: '3', label: 'Upper Bowl', color: 'darkgreen' },
    { innerR: 2200, outerR: 2600, rows: 35, seatsPerRow: 26, prefix: '4', label: 'Upper Deck', color: 'lightblue' },
  ];
  
  const seatSpacing = 25;
  const rowSpacing = 30;
  
  const quadrantGap = 40;

  tierConfigs.forEach((tier, tierIndex) => {
    const sectionsPerTier = tier.sectionsPerTier ?? 24;
    const seatsPerSection = Math.max(8, Math.ceil(tier.seatsPerRow / sectionsPerTier));
    const seatsPerRow = sectionsPerTier * seatsPerSection;
    const anglePerSlot = (2 * Math.PI) / seatsPerRow;
    const sectionCount = Math.floor((tier.outerR - tier.innerR) / rowSpacing);
    const actualRows = Math.min(tier.rows, sectionCount);
    const radialStep = (tier.outerR - tier.innerR) / actualRows;
    
    for (let rowIndex = 1; rowIndex <= actualRows; rowIndex++) {
      if (totalSeats >= TARGET_SEATS) break;
      
      const radius = tier.innerR + (rowIndex - 1) * radialStep;
      for (let sectionNum = 1; sectionNum <= sectionsPerTier; sectionNum++) {
        if (totalSeats >= TARGET_SEATS) break;
        
        const sectionId = `${tier.prefix}${sectionNum.toString().padStart(2, '0')}`;
        const sectionLabel = `${tier.label} ${sectionNum}`;
        
        let section = sections.find(s => s.id === sectionId);
        if (!section) {
          section = {
            id: sectionId,
            label: sectionLabel,
            transform: { x: 0, y: 0, scale: 1 },
            rows: [],
          };
          sections.push(section);
        }
        
        let row = section.rows.find(r => r.index === rowIndex);
        if (!row) {
          row = { index: rowIndex, seats: [] };
          section.rows.push(row);
        }
        
        for (let seatNum = 1; seatNum <= seatsPerSection; seatNum++) {
          if (totalSeats >= TARGET_SEATS) break;
          
          const slotIndex = (sectionNum - 1) * seatsPerSection + (seatNum - 0.5);
          const angle = slotIndex * anglePerSlot;
          
          const dirX = Math.cos(angle);
          const dirY = Math.sin(angle);
          const stretchX = 1.2;
          const stretchY = 0.8;
          const stretchedMagnitude = radius * Math.sqrt(Math.pow(dirX * stretchX, 2) + Math.pow(dirY * stretchY, 2));
          const x = centerX + dirX * stretchedMagnitude;
          const y = centerY + dirY * stretchedMagnitude;
          
          const distFromCenterX = Math.abs(x - centerX);
          const distFromCenterY = Math.abs(y - centerY);
          if (distFromCenterX < fieldWidth / 2 && distFromCenterY < fieldHeight / 2) {
            continue;
          }
          
          const snappedX = Math.round(x / 5) * 5;
          const snappedY = Math.round(y / 5) * 5;
          
          const withinVerticalGap = Math.abs(snappedX - centerX) < quadrantGap;
          const withinHorizontalGap = Math.abs(snappedY - centerY) < quadrantGap;
          if (withinVerticalGap || withinHorizontalGap) {
            continue;
          }

          const rand = Math.random();
          let status = 'available';
          if (rand < 0.1) status = 'reserved';
          else if (rand < 0.25) status = 'sold';
          else if (rand < 0.3) status = 'held';
          
          const isLeft = snappedX < centerX;
          const isTop = snappedY < centerY;
          const priceTier = isTop ? (isLeft ? 1 : 2) : (isLeft ? 3 : 4);
          
          row.seats.push({
            id: `${sectionId}-${rowIndex}-${seatNum.toString().padStart(2, '0')}`,
            col: seatNum,
            x: snappedX,
            y: snappedY,
            priceTier: priceTier,
            status: status,
          });
          totalSeats++;
        }
      }
    }
  });
  
  sections.sort((a, b) => a.id.localeCompare(b.id));
  
  sections.forEach(section => {
    section.rows.sort((a, b) => a.index - b.index);
  });

  const venue = {
    venueId: 'arena-large-test',
    name: 'Stadium Arena (5,000 seats)',
    map: { width: 8000, height: 2000 },
    sections: sections,
  };

  return { venue, totalSeats };
}

const { venue, totalSeats } = generateLargeVenue();
const outputPath = path.join(__dirname, '..', 'public', 'venue-large.json');

fs.writeFileSync(outputPath, JSON.stringify(venue, null, 2));
console.log(`Generated venue with ${totalSeats} seats`);
console.log(`Saved to: ${outputPath}`);

