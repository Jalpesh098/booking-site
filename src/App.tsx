import { useState, useMemo, useEffect, useRef } from 'react';
import { useVenue } from './hooks/useVenue';
import { useSeatSelection } from './hooks/useSeatSelection';
import { useTheme } from './hooks/useTheme';
import { useEventType } from './hooks/useEventType';
import { SeatingMap } from './components/SeatingMap';
import { SelectionPopover } from './components/SelectionPopover';
import { MapControls } from './components/MapControls';
import { PRICE_TIERS } from './components/Seat';
import type { SelectedSeat } from './types/venue';
import './App.css';

function App() {
  const [venueFile, setVenueFile] = useState('venue-1000.json');
  const { venue: rawVenue, loading, error } = useVenue(venueFile);
  const { selectedSeats, toggleSeat, clearSelection, maxSelections, setSelectedSeats } = useSeatSelection();
  const { theme, toggleTheme } = useTheme();
  const {
    applyEventTypeToSeats,
    getSeatPrice,
  } = useEventType();
  const [, setSelectedSeatForDetails] = useState<SelectedSeat | null>(null);
  const [focusSeat, setFocusSeat] = useState<SelectedSeat | null>(null);
  const [focusRequestId, setFocusRequestId] = useState(0);
  const [heatMapEnabled, setHeatMapEnabled] = useState(false);

  const initialVenueRef = useRef(venueFile);

  useEffect(() => {
    if (initialVenueRef.current === venueFile) {
      return;
    }
    initialVenueRef.current = venueFile;
    clearSelection();
    setSelectedSeatForDetails(null);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [venueFile]);

  const venue = useMemo(() => {
    if (!rawVenue) return null;
    return applyEventTypeToSeats(rawVenue);
  }, [rawVenue, applyEventTypeToSeats]);

  const selectedSeatIds = useMemo(() => new Set(selectedSeats.map((s) => s.id)), [selectedSeats]);

  const seatLegend = useMemo(() => {
    if (heatMapEnabled) {
      return Object.entries(PRICE_TIERS).map(([tier, info]) => ({
        label: `Tier ${tier} • $${info.price}`,
        color: info.color,
      }));
    }

    return [
      { label: 'Available', color: '#d1d5db' },
      { label: 'Reserved', color: '#fbbf24' },
      { label: 'Sold', color: '#dc2626' },
      { label: 'Held', color: '#a78bfa' },
      { label: 'Selected', color: '#8b5cf6' },
    ];
  }, [heatMapEnabled]);

  const allSeats = useMemo(() => {
    if (!venue) return [];
    const seats: Array<SelectedSeat> = [];
    venue.sections.forEach((section) => {
      section.rows.forEach((row) => {
        row.seats.forEach((seat) => {
          seats.push({
            ...seat,
            sectionId: section.id,
            sectionLabel: section.label,
            rowIndex: row.index,
          });
        });
      });
    });
    return seats;
  }, [venue]);

  const handleSeatClick = (seat: SelectedSeat) => {
    setSelectedSeatForDetails(seat);
  };

  const handleSeatFocus = (seat: SelectedSeat) => {
    setSelectedSeatForDetails(seat);
  };

  const handleSeatSelect = (seat: SelectedSeat) => {
    toggleSeat(seat);
  };

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gray-50 dark:bg-gray-900">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 dark:border-blue-400 mx-auto mb-4"></div>
          <p className="text-gray-600 dark:text-gray-300">Loading venue data...</p>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gray-50 dark:bg-gray-900">
        <div className="text-center p-6 bg-red-50 dark:bg-red-900/30 border border-red-200 dark:border-red-800 rounded-lg">
          <h2 className="text-xl font-semibold text-red-800 dark:text-red-300 mb-2">Error Loading Venue</h2>
          <p className="text-red-600 dark:text-red-400">{error}</p>
        </div>
      </div>
    );
  }

  if (!venue) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gray-50 dark:bg-gray-900">
        <p className="text-gray-600 dark:text-gray-300">No venue data available</p>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50 dark:bg-gray-900 transition-colors">
      <header className="bg-white dark:bg-gray-800 shadow-sm border-b border-gray-200 dark:border-gray-700 transition-colors">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4">
          <div className="flex justify-between items-center">
            <div>
              <h1 className="text-2xl font-bold text-gray-900 dark:text-gray-100">{venue.name}</h1>
              <p className="text-sm text-gray-600 dark:text-gray-400 mt-1">
                Select up to {maxSelections} seats
                {allSeats.length > 0 && (
                  <span className="ml-2 text-xs">({allSeats.length.toLocaleString()} total seats)</span>
                )}
              </p>
            </div>
            <div className="flex gap-2 flex-wrap items-center">
              <SelectionPopover
                selectedSeats={selectedSeats}
                maxSelections={maxSelections}
                onClear={clearSelection}
                getSeatPrice={getSeatPrice}
              />
              <div className="flex gap-1 bg-gray-100 dark:bg-gray-700 rounded-lg p-1">
                {[500, 1000, 5000, 10000].map((size) => (
                  <button
                    key={size}
                    onClick={() => setVenueFile(`venue-${size}.json`)}
                    className={`px-3 py-1.5 rounded-md text-xs font-medium transition-colors focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-offset-2 dark:focus:ring-offset-gray-800 ${
                      venueFile === `venue-${size}.json`
                        ? 'bg-blue-600 text-white shadow-sm'
                        : 'bg-transparent text-gray-700 dark:text-gray-300 hover:bg-gray-200 dark:hover:bg-gray-600'
                    }`}
                    aria-label={`Switch to ${size.toLocaleString()} seats`}
                  >
                    {size >= 1000 ? `${size / 1000}K` : size}
                  </button>
                ))}
              </div>
              <button
                onClick={toggleTheme}
                className="px-4 py-2 rounded-md text-sm font-medium bg-gray-200 dark:bg-gray-700 text-gray-700 dark:text-gray-200 hover:bg-gray-300 dark:hover:bg-gray-600 transition-colors focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-offset-2 dark:focus:ring-offset-gray-800"
                aria-label={`Switch to ${theme === 'light' ? 'dark' : 'light'} mode`}
              >
                {theme === 'light' ? '🌙 Dark' : '☀️ Light'}
              </button>
            </div>
          </div>
        </div>
      </header>

      <main className="max-w-full mx-auto px-4 sm:px-6 lg:px-8 py-6">
        <div className="bg-white dark:bg-gray-800 rounded-lg shadow-sm border border-gray-200 dark:border-gray-700 transition-colors overflow-hidden">
          <div className="px-6 py-4 border-b border-gray-200 dark:border-gray-700 bg-blue-50/70 dark:bg-blue-900/20">
            <div className="flex items-center gap-2 text-sm text-blue-800 dark:text-blue-200">
              <span role="img" aria-hidden="true">
                ℹ️
              </span>
              <span>You can select up to {maxSelections} seats.</span>
            </div>
          </div>
          <MapControls
            allSeats={allSeats}
            selectedSeats={selectedSeats}
            onSelectSeats={setSelectedSeats}
            maxSelections={maxSelections}
            onSeatsFound={(seats) => {
              if (seats && seats.length > 0) {
                setFocusSeat(seats[0]);
                setFocusRequestId((prev) => prev + 1);
              }
            }}
          />
          <div
            className="flex flex-wrap items-center justify-between gap-3 px-6 py-3 text-xs sm:text-sm text-gray-700 dark:text-gray-300 border-t border-gray-200 dark:border-gray-700"
            aria-label={heatMapEnabled ? 'Seat price tier legend' : 'Seat status legend'}
          >
            <div className="flex flex-wrap items-center gap-3">
              {seatLegend.map((item) => (
                <div key={item.label} className="flex items-center gap-2">
                  <span
                    aria-hidden="true"
                    className="inline-block w-3 h-3 rounded-full border border-white/40"
                    style={{ backgroundColor: item.color }}
                  ></span>
                  <span>{item.label}</span>
                </div>
              ))}
            </div>
            <button
              type="button"
              onClick={() => setHeatMapEnabled((prev) => !prev)}
              aria-pressed={heatMapEnabled}
              className={`inline-flex items-center gap-2 px-3 py-1.5 rounded-md text-xs font-medium border transition-colors focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-offset-2 dark:focus:ring-offset-gray-800 ${
                heatMapEnabled
                  ? 'bg-blue-600 text-white border-blue-600 shadow-sm'
                  : 'bg-white dark:bg-gray-900 text-gray-700 dark:text-gray-200 border-gray-300 dark:border-gray-600 hover:bg-gray-100 dark:hover:bg-gray-700'
              }`}
            >
              <span role="img" aria-hidden="true">
                🔥
              </span>
              {heatMapEnabled ? 'Heat Map On' : 'Heat Map Off'}
            </button>
          </div>
          <SeatingMap
            venue={venue}
            selectedSeatIds={selectedSeatIds}
            onSeatClick={handleSeatClick}
            onSeatFocus={handleSeatFocus}
            onSeatSelect={handleSeatSelect}
            focusSeat={focusSeat}
            focusRequestId={focusRequestId}
            heatMapEnabled={heatMapEnabled}
          />
        </div>
      </main>
    </div>
  );
}

export default App;
