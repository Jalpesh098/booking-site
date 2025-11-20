# Booking App - Interactive Seating Map

A high-performance React application for interactive seat selection in large venues. Built with React, TypeScript, Vite, and Tailwind CSS.

## Quick Start

```bash
pnpm install && pnpm dev
```

The application will be available at `http://localhost:5173`.

## Features

- 🎯 **Interactive Seat Selection** - Click or use keyboard to select up to 8 seats
- 🔍 **Zoom & Pan** - Mouse wheel zoom, drag to pan, click to zoom to seat
- 📱 **Touch Support** - Pinch-to-zoom and drag gestures for mobile devices
- 🎨 **Theme Support** - Light and dark mode
- 🔥 **Heat Map** - Visualize seat pricing tiers
- ⌨️ **Keyboard Navigation** - Full keyboard accessibility with arrow keys
- 📊 **Selection Summary** - View selected seats with pricing
- 🔎 **Find Adjacent Seats** - Automatically find and select adjacent seats
- 💾 **LocalStorage Persistence** - Selections persist across page reloads
- ⚡ **Performance Optimized** - Handles venues with 10,000+ seats smoothly

## Architecture Choices and Trade-offs

### State Management

**Choice**: Custom React hooks pattern instead of Redux/Zustand  
**Rationale**: 
- Simpler mental model for this application size
- No external dependencies needed
- Easier to test and reason about
- Trade-off: May need refactoring if app grows significantly

**Implementation**:
- `useVenue` - Manages venue data loading
- `useSeatSelection` - Handles seat selection state and localStorage
- `useTheme` - Theme management with localStorage persistence
- `useEventType` - Event-specific seat pricing logic

### Rendering Strategy

**Choice**: Viewport-based rendering with adaptive sampling  
**Rationale**:
- Only renders seats visible in the viewport (plus padding)
- Dynamically adjusts max seats based on zoom level
- Samples seats when count exceeds threshold
- Trade-off: Slight visual artifacts at extreme zoom levels with sampling

**Implementation**:
- Calculates visible bounds based on transform (x, y, scale)
- Prioritizes selected seats (always rendered)
- Samples other seats when count > MAX_SEATS (varies by zoom: 6K-32K)
- Uses `useMemo` to prevent unnecessary recalculations

### Performance Optimizations

**1. RequestAnimationFrame Batching**
- Transform updates batched via RAF to prevent layout thrashing
- Smooth 60fps interactions even with thousands of seats

**2. Adaptive Seat Sizing**
- Seat size scales inversely with zoom level
- Prevents visual clutter at high zoom
- Reduces rendering cost at low zoom

**3. Memoization Strategy**
- Heavy computations wrapped in `useMemo`
- Callbacks wrapped in `useCallback` to prevent child re-renders
- Component memoization with `React.memo` for Seat components

**4. Event Handling**
- Native event listeners with `{ passive: false }` for wheel/touch
- Prevents default scroll behavior for custom zoom/pan
- Trade-off: Slightly more complex than React synthetic events

**5. Progressive Zoom Levels**
- Three zoom states (0, 1, 2) for different interaction modes
- Click-to-zoom progression: overview → section → seat detail
- Reduces cognitive load and improves UX

### SVG Rendering

**Choice**: SVG instead of Canvas  
**Rationale**:
- Better accessibility (semantic elements, keyboard navigation)
- Easier to implement hover states and tooltips
- CSS styling and transitions work naturally
- Trade-off: Slightly higher memory usage than Canvas

### Data Structure

**Choice**: Nested structure (Venue → Sections → Rows → Seats)  
**Rationale**:
- Matches real-world venue organization
- Easy to filter and organize by section/row
- Trade-off: Requires flattening for some operations (e.g., finding adjacent seats)

### Accessibility

**Implementation**:
- Full keyboard navigation (arrow keys, Enter, Space)
- ARIA labels and roles
- Focus indicators
- Semantic HTML structure
- Trade-off: Additional complexity in event handling

## Testing

The project includes comprehensive end-to-end tests using Playwright.

### Running Tests

```bash
# Run all E2E tests (headless)
pnpm run test:e2e

# Run tests with UI mode (recommended for debugging)
pnpm run test:e2e:ui

# Run tests in headed mode (see browser)
pnpm run test:e2e:headed

# Debug tests
pnpm run test:e2e:debug

# View test report
pnpm run test:e2e:report
```

### Test Coverage

The test suite covers:
- ✅ Seat selection and deselection
- ✅ Maximum selection limit (8 seats)
- ✅ Venue switching (500, 1K, 5K, 10K seats)
- ✅ Map interactions (zoom, pan, click)
- ✅ Find adjacent seats feature
- ✅ Selection summary and pricing
- ✅ Theme toggle (light/dark)
- ✅ Heat map toggle
- ✅ Keyboard navigation
- ✅ Accessibility features
- ✅ LocalStorage persistence

### Test Structure

Tests are organized in `e2e/` directory:
- `seat-selection.spec.ts` - Core selection functionality
- `venue-switching.spec.ts` - Venue loading and switching
- `map-interactions.spec.ts` - Zoom, pan, gestures
- `find-adjacent.spec.ts` - Adjacent seat finding
- `selection-summary.spec.ts` - Selection summary UI
- `theme-and-heatmap.spec.ts` - Theme and heat map features
- `keyboard-navigation.spec.ts` - Keyboard accessibility
- `accessibility.spec.ts` - Accessibility compliance

For detailed testing documentation, see [E2E_TESTING.md](./E2E_TESTING.md).

## Project Structure

```
src/
├── components/          # React components
│   ├── SeatingMap.tsx  # Main map component with zoom/pan
│   ├── Seat.tsx        # Individual seat component
│   ├── MapControls.tsx # Find adjacent seats controls
│   └── ...
├── hooks/              # Custom React hooks
│   ├── useVenue.ts
│   ├── useSeatSelection.ts
│   ├── useTheme.ts
│   └── useEventType.ts
├── types/              # TypeScript type definitions
├── utils/              # Utility functions
│   ├── findAdjacentSeats.ts
│   └── organizeSectionsByPrice.ts
└── App.tsx            # Main application component

e2e/                   # Playwright E2E tests
public/                # Static assets and venue JSON files
```

## Available Scripts

- `pnpm dev` - Start development server
- `pnpm build` - Build for production
- `pnpm preview` - Preview production build
- `pnpm lint` - Run ESLint
- `pnpm test:e2e` - Run E2E tests
- `pnpm test:e2e:ui` - Run E2E tests with UI
- `pnpm test:e2e:headed` - Run E2E tests in headed mode
- `pnpm test:e2e:debug` - Debug E2E tests
- `pnpm test:e2e:report` - View test report

## Browser Support

- Chrome/Edge (Chromium) - Fully supported
- Firefox - Fully supported
- Safari - Fully supported
- Mobile browsers - Touch gestures supported

## Performance Characteristics

- **Initial Load**: < 1s for venues up to 10K seats
- **Interaction Latency**: < 16ms (60fps) for zoom/pan
- **Memory Usage**: ~50-100MB for 10K seat venues
- **Rendering**: Viewport-based, typically 1K-5K seats rendered at once

## Development Notes

### Adding New Venues

1. Create a JSON file in `public/` following the venue schema
2. Add venue file option in `App.tsx` venue switcher
3. Venue files are automatically loaded from `/public/`

### Customizing Seat Limits

Edit `useSeatSelection.ts` to change `maxSelections` (default: 8).

### Adjusting Performance Thresholds

Edit `SeatingMap.tsx`:
- `MAX_SEATS` values for different zoom levels
- `adaptiveSeatSize` calculations
- Viewport padding values

## License

Private project - All rights reserved

