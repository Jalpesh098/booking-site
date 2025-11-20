import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

function generateVenue(targetSeats) {
  const sections = [];
  let totalSeats = 0;
  let minX = Infinity;
  let minY = Infinity;
  let maxX = -Infinity;
  let maxY = -Infinity;
  
  const centerX = 5000;
  const centerY = 3000;
  const fieldWidth = 1200;
  const fieldHeight = 600;
  
  let numTiers = 4;
  let maxRadius = 2000;
  
  if (targetSeats >= 10000) {
    numTiers = 6;
    maxRadius = 3500;
  } else if (targetSeats >= 5000) {
    numTiers = 5;
    maxRadius = 2800;
  } else if (targetSeats >= 2000) {
    numTiers = 4;
    maxRadius = 2200;
  } else {
    numTiers = 3;
    maxRadius = 1800;
  }
  
  const tierConfigs = [];
  const baseInnerR = 600;
  const radiusStep = (maxRadius - baseInnerR) / numTiers;
  
  for (let i = 0; i < numTiers; i++) {
    const innerR = baseInnerR + (i * radiusStep);
    const outerR = baseInnerR + ((i + 1) * radiusStep);
    const rows = Math.floor((outerR - innerR) / 30);
    const seatsPerRow = Math.floor((2 * Math.PI * innerR) / 25);
    
    tierConfigs.push({
      innerR,
      outerR,
      rows: Math.max(10, rows),
      seatsPerRow: Math.max(15, seatsPerRow),
      prefix: String.fromCharCode(65 + i),
      label: i === 0 ? 'VIP' : i === 1 ? 'Premium' : i === 2 ? 'Standard' : i === 3 ? 'Economy' : 'Budget',
    });
  }
  
  const seatSpacing = 25;
  const rowSpacing = 30;
  
  const quadrantGap = 40;

  tierConfigs.forEach((tier) => {
    const sectionsPerTier = Math.min(24, Math.max(12, Math.floor(tier.seatsPerRow / 8)));
    const seatsPerSection = Math.max(6, Math.ceil(tier.seatsPerRow / sectionsPerTier));
    const seatsPerRow = sectionsPerTier * seatsPerSection;
    const anglePerSlot = (2 * Math.PI) / seatsPerRow;

    const actualRows = tier.rows;
    const radialStep = (tier.outerR - tier.innerR) / actualRows;
    
    for (let rowIndex = 1; rowIndex <= actualRows; rowIndex++) {
      if (totalSeats >= targetSeats) break;
      
      const radius = tier.innerR + (rowIndex - 1) * radialStep;
      
      for (let sectionNum = 1; sectionNum <= sectionsPerTier; sectionNum++) {
        if (totalSeats >= targetSeats) break;
        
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
          if (totalSeats >= targetSeats) break;
          
          const slotIndex = (sectionNum - 1) * seatsPerSection + (seatNum - 0.5);
          const angle = slotIndex * anglePerSlot;

          const dirX = Math.cos(angle);
          const dirY = Math.sin(angle);
          const stretchX = 1.3;
          const stretchY = 0.9;
          const stretchedMagnitude = radius * Math.sqrt(Math.pow(dirX * stretchX, 2) + Math.pow(dirY * stretchY, 2));
          
          const x = centerX + dirX * stretchedMagnitude;
          const y = centerY + dirY * stretchedMagnitude;
          
          const distFromCenterX = Math.abs(x - centerX);
          const distFromCenterY = Math.abs(y - centerY);
          if (distFromCenterX < fieldWidth / 2 && distFromCenterY < fieldHeight / 2) {
            continue;
          }

          const withinVerticalGap = Math.abs(x - centerX) < quadrantGap;
          const withinHorizontalGap = Math.abs(y - centerY) < quadrantGap;
          if (withinVerticalGap || withinHorizontalGap) {
            continue;
          }
          
          const rand = Math.random();
          let status = 'available';
          if (rand < 0.08) status = 'reserved';
          else if (rand < 0.20) status = 'sold';
          else if (rand < 0.25) status = 'held';

          const isLeft = x < centerX;
          const isTop = y < centerY;
          const priceTier = isTop ? (isLeft ? 1 : 2) : (isLeft ? 3 : 4);
          
          const seatData = {
            id: `${sectionId}-${rowIndex}-${seatNum.toString().padStart(2, '0')}`,
            col: seatNum,
            x: Math.round(x),
            y: Math.round(y),
            priceTier,
            status: status,
          };
          
          row.seats.push(seatData);
          
          minX = Math.min(minX, seatData.x);
          minY = Math.min(minY, seatData.y);
          maxX = Math.max(maxX, seatData.x);
          maxY = Math.max(maxY, seatData.y);
          totalSeats++;
        }
      }
    }
  });
  
  sections.sort((a, b) => a.id.localeCompare(b.id));
  
  sections.forEach(section => {
    section.rows.sort((a, b) => a.index - b.index);
  });

  const padding = 200;
  let mapWidth;
  let mapHeight;
  
  if (Number.isFinite(minX) && Number.isFinite(maxX) && Number.isFinite(minY) && Number.isFinite(maxY)) {
    const widthRange = maxX - minX || 0;
    const heightRange = maxY - minY || 0;
    const offsetX = Math.round(padding - minX);
    const offsetY = Math.round(padding - minY);
    
    sections.forEach(section => {
      section.rows.forEach(row => {
        row.seats.forEach(seat => {
          seat.x += offsetX;
          seat.y += offsetY;
        });
      });
    });
    
    mapWidth = Math.ceil(widthRange + padding * 2);
    mapHeight = Math.ceil(heightRange + padding * 2);
  } else {
    mapWidth = Math.ceil((centerX + maxRadius * 1.3) * 1.1);
    mapHeight = Math.ceil((centerY + maxRadius * 0.9) * 1.1);
  }

  const venue = {
    venueId: `venue-${targetSeats}`,
    name: `Event Center (${totalSeats.toLocaleString()} seats)`,
    map: { width: mapWidth, height: mapHeight },
    sections: sections,
  };

  return { venue, totalSeats };
}

const seatCounts = [500, 1000, 5000, 10000];

seatCounts.forEach(seatCount => {
  const { venue, totalSeats } = generateVenue(seatCount);
  const outputPath = path.join(__dirname, '..', 'public', `venue-${seatCount}.json`);
  
  fs.writeFileSync(outputPath, JSON.stringify(venue, null, 2));
  console.log(`✓ Generated venue-${seatCount}.json with ${totalSeats.toLocaleString()} seats`);
});

console.log('\nAll venues generated successfully!');

