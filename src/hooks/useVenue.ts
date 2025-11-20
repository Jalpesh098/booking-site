import { useState, useEffect } from 'react';
import type { Venue } from '../types/venue';
import { organizeSectionsByPrice } from '../utils/organizeSectionsByPrice';

export function useVenue(venueFile: string = 'venue.json') {
  const [venue, setVenue] = useState<Venue | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    setLoading(true);
    setError(null);
    fetch(`/${venueFile}`)
      .then((res) => {
        if (!res.ok) {
          throw new Error(`Failed to load venue: ${res.statusText}`);
        }
        return res.json();
      })
      .then((data: Venue) => {
        const skipReorganization = data.venueId === 'stadium-venue' || data.venueId?.startsWith('venue-');
        const reorganizedVenue = skipReorganization 
          ? data 
          : organizeSectionsByPrice(data);
        setVenue(reorganizedVenue);
        setLoading(false);
      })
      .catch((err) => {
        setError(err instanceof Error ? err.message : 'Unknown error');
        setLoading(false);
      });
  }, [venueFile]);

  return { venue, loading, error };
}

