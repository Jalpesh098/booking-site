import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

function generateStadiumVenue() {
  const sections = [];
  let totalSeats = 0;
  const TARGET_SEATS = 5000;
  
  const centerX = 4000;
  const centerY = 3000;
  const stageWidth = 800;
  const stageHeight = 200;
  
  const sectionConfigs = [
    { name: 'VIP SEATS', priceTier: 1, innerR: 200, outerR: 400, startAngle: Math.PI * 0.3, endAngle: Math.PI * 0.7, rows: 10, seatsPerRow: 30 },
    { name: 'PLATINUM', priceTier: 1, innerR: 400, outerR: 700, startAngle: Math.PI * 0.25, endAngle: Math.PI * 0.75, rows: 15, seatsPerRow: 35 },
    { name: 'PEARL LEFT', priceTier: 2, innerR: 400, outerR: 700, startAngle: Math.PI * 0.1, endAngle: Math.PI * 0.25, rows: 15, seatsPerRow: 25 },
    { name: 'PEARL RIGHT', priceTier: 2, innerR: 400, outerR: 700, startAngle: Math.PI * 0.75, endAngle: Math.PI * 0.9, rows: 15, seatsPerRow: 25 },
    { name: 'DIAMOND', priceTier: 2, innerR: 700, outerR: 1100, startAngle: Math.PI * 0.2, endAngle: Math.PI * 0.8, rows: 18, seatsPerRow: 40 },
    { name: 'VIP BOX LEFT', priceTier: 1, innerR: 700, outerR: 900, startAngle: Math.PI * 0.05, endAngle: Math.PI * 0.2, rows: 10, seatsPerRow: 15 },
    { name: 'VIP BOX RIGHT', priceTier: 1, innerR: 700, outerR: 900, startAngle: Math.PI * 0.8, endAngle: Math.PI * 0.95, rows: 10, seatsPerRow: 15 },
    { name: 'GOLD LEFT', priceTier: 2, innerR: 900, outerR: 1200, startAngle: Math.PI * 0.0, endAngle: Math.PI * 0.3, rows: 12, seatsPerRow: 30 },
    { name: 'GOLD RIGHT', priceTier: 2, innerR: 900, outerR: 1200, startAngle: Math.PI * 0.7, endAngle: Math.PI * 1.0, rows: 12, seatsPerRow: 30 },
    { name: 'SILVER', priceTier: 3, innerR: 1100, outerR: 1600, startAngle: Math.PI * 0.15, endAngle: Math.PI * 0.85, rows: 22, seatsPerRow: 50 },
    { name: 'BRONZE', priceTier: 4, innerR: 1600, outerR: 2200, startAngle: Math.PI * 0.1, endAngle: Math.PI * 0.9, rows: 25, seatsPerRow: 60 },
  ];
  
  const rowSpacing = 30;
  const seatSpacing = 20;
  
  sectionConfigs.forEach((config) => {
    const sectionId = config.name.replace(/\s+/g, '-').toUpperCase();
    const section = {
      id: sectionId,
      label: config.name,
      transform: { x: 0, y: 0, scale: 1 },
      rows: [],
    };
    
    const radialStep = (config.outerR - config.innerR) / config.rows;
    const angleRange = config.endAngle - config.startAngle;
    
    for (let rowIdx = 0; rowIdx < config.rows; rowIdx++) {
      if (totalSeats >= TARGET_SEATS) break;
      
      const radius = config.innerR + (rowIdx + 0.5) * radialStep;
      const circumference = radius * angleRange;
      const seatsInRow = Math.min(config.seatsPerRow, Math.floor(circumference / seatSpacing));
      const angleStep = angleRange / seatsInRow;
      
      const row = {
        index: rowIdx + 1,
        seats: [],
      };
      
      for (let seatIdx = 0; seatIdx < seatsInRow; seatIdx++) {
        if (totalSeats >= TARGET_SEATS) break;
        
        const angle = config.startAngle + (seatIdx + 0.5) * angleStep;
        
        const x = centerX + radius * Math.cos(angle);
        const y = centerY + radius * Math.sin(angle);
        
        const rand = Math.random();
        let status = 'available';
        if (rand < 0.1) status = 'reserved';
        else if (rand < 0.25) status = 'sold';
        else if (rand < 0.3) status = 'held';
        
        row.seats.push({
          id: `${sectionId}-${rowIdx + 1}-${(seatIdx + 1).toString().padStart(2, '0')}`,
          col: seatIdx + 1,
          x: Math.round(x),
          y: Math.round(y),
          priceTier: config.priceTier,
          status: status,
        });
        
        totalSeats++;
      }
      
      if (row.seats.length > 0) {
        section.rows.push(row);
      }
    }
    
    if (section.rows.length > 0) {
      sections.push(section);
    }
  });
  
  sections.sort((a, b) => {
    const aConfig = sectionConfigs.find(c => c.name === a.label);
    const bConfig = sectionConfigs.find(c => c.name === b.label);
    return (aConfig?.innerR || 0) - (bConfig?.innerR || 0);
  });
  
  sections.forEach(section => {
    section.rows.sort((a, b) => a.index - b.index);
  });

  const venue = {
    venueId: 'stadium-venue',
    name: 'Stadium Arena (5,000 seats)',
    map: { width: 8000, height: 4000 },
    sections: sections,
  };

  return { venue, totalSeats };
}

const { venue, totalSeats } = generateStadiumVenue();
const outputPath = path.join(__dirname, '..', 'public', 'venue-stadium.json');

fs.writeFileSync(outputPath, JSON.stringify(venue, null, 2));
console.log(`Generated stadium venue with ${totalSeats} seats`);
console.log(`Saved to: ${outputPath}`);

