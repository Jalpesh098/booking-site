import { useState, useMemo, useCallback, memo, useRef, useEffect } from 'react';
import type { Venue, SelectedSeat } from '../types/venue';
import { SeatComponent } from './Seat';
import { SeatTooltip } from './SeatTooltip';

interface SeatingMapProps {
  venue: Venue;
  selectedSeatIds: Set<string>;
  onSeatClick?: (seat: SelectedSeat) => void;
  onSeatFocus?: (seat: SelectedSeat) => void;
  onSeatSelect: (seat: SelectedSeat) => void;
  onZoomToSeat?: (seat: SelectedSeat) => void;
  focusSeat?: SelectedSeat | null;
  focusRequestId?: number;
  heatMapEnabled?: boolean;
}

export const SeatingMap = memo(function SeatingMap({
  venue,
  selectedSeatIds,
  onSeatClick,
  onSeatFocus,
  onSeatSelect,
  onZoomToSeat,
  focusSeat,
  focusRequestId = 0,
  heatMapEnabled = false,
}: SeatingMapProps) {
  const [focusedSeatId, setFocusedSeatId] = useState<string | null>(null);
  const [, setKeyboardSeatIndex] = useState<number | null>(null);
  const [hoveredSeat, setHoveredSeat] = useState<SelectedSeat | null>(null);
  const [tooltipPosition, setTooltipPosition] = useState({ x: 0, y: 0 });
  const [transform, setTransform] = useState({ x: 0, y: 0, scale: 1 });
  const [isPanning, setIsPanning] = useState(false);
  const [isMousePanning, setIsMousePanning] = useState(false);
  const [isInteracting, setIsInteracting] = useState(false); // Track if user is panning/zooming
  const lastPanPointRef = useRef({ x: 0, y: 0 });
  const [lastTouchDistance, setLastTouchDistance] = useState<number | null>(null);
  const [containerSize, setContainerSize] = useState({ width: 0, height: 0 });
  const [isInitialized, setIsInitialized] = useState(false);
  const [zoomLevel, setZoomLevel] = useState<0 | 1 | 2>(0); // 0 = normal, 1 = first zoom, 2 = second zoom
  const containerRef = useRef<HTMLDivElement>(null);
  const svgRef = useRef<SVGSVGElement>(null);
  const tooltipUpdateRef = useRef<number | null>(null);
  const transformRef = useRef(transform);
  const rafRef = useRef<number | null>(null);
  const pendingTransformRef = useRef<{ x: number; y: number; scale: number } | null>(null);
  
  useEffect(() => {
    transformRef.current = transform;
  }, [transform]);
  
  useEffect(() => {
    return () => {
      if (rafRef.current !== null) {
        cancelAnimationFrame(rafRef.current);
      }
    };
  }, []);

  useEffect(() => {
    const updateSize = () => {
      if (containerRef.current) {
        const rect = containerRef.current.getBoundingClientRect();
        setContainerSize({ width: rect.width, height: rect.height });
      }
    };

    updateSize();
    window.addEventListener('resize', updateSize);
    return () => window.removeEventListener('resize', updateSize);
  }, []);

  useEffect(() => {
    setIsInitialized(false);
    setZoomLevel(0);
  }, [venue.venueId]);

  useEffect(() => {
    const scale = transform.scale;
    if (scale <= 0.5) {
      setZoomLevel(0);
    } else if (scale < 3) {
      setZoomLevel(1);
    } else {
      setZoomLevel(2);
    }
  }, [transform.scale]);

  const allSeats = useMemo(() => {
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

  const totalSeatCount = allSeats.length;
  const availableSeats = useMemo(
    () => allSeats.filter((seat) => seat.status === 'available'),
    [allSeats]
  );

  const seatBounds = useMemo(() => {
    if (allSeats.length === 0) {
      return {
        minX: 0,
        minY: 0,
        width: venue.map.width,
        height: venue.map.height,
      };
    }

    let minX = Number.POSITIVE_INFINITY;
    let maxX = Number.NEGATIVE_INFINITY;
    let minY = Number.POSITIVE_INFINITY;
    let maxY = Number.NEGATIVE_INFINITY;

    for (let i = 0; i < allSeats.length; i++) {
      const seat = allSeats[i];
      if (seat.x < minX) minX = seat.x;
      if (seat.x > maxX) maxX = seat.x;
      if (seat.y < minY) minY = seat.y;
      if (seat.y > maxY) maxY = seat.y;
    }

    const padding = totalSeatCount <= 5000 ? 80 : 40;
    const paddedMinX = Math.max(0, minX - padding);
    const paddedMaxX = Math.min(venue.map.width, maxX + padding);
    const paddedMinY = Math.max(0, minY - padding);
    const paddedMaxY = Math.min(venue.map.height, maxY + padding);

    return {
      minX: paddedMinX,
      minY: paddedMinY,
      width: Math.max(1, paddedMaxX - paddedMinX),
      height: Math.max(1, paddedMaxY - paddedMinY),
    };
  }, [allSeats, totalSeatCount, venue.map.height, venue.map.width]);

  const computeCenteredTransform = useCallback(
    (scale: number, containerWidth: number, containerHeight: number) => {
      const contentWidth = seatBounds.width * scale;
      const contentHeight = seatBounds.height * scale;
      const x = (containerWidth - contentWidth) / 2 - seatBounds.minX * scale;
      const y = (containerHeight - contentHeight) / 2 - seatBounds.minY * scale;
      return { x, y };
    },
    [seatBounds]
  );

  useEffect(() => {
    if (!isInitialized && containerRef.current && containerSize.width > 0 && containerSize.height > 0) {
      const shouldAutoFit = totalSeatCount > 0 && totalSeatCount <= 5000;
      let initialScale = 0.15;

      if (shouldAutoFit) {
        const widthScale = containerSize.width / seatBounds.width;
        const heightScale = containerSize.height / seatBounds.height;
        const fitScale = Math.min(widthScale, heightScale) * 0.9;
        initialScale = Math.min(1.2, Math.max(0.15, fitScale));
      }

      const { x, y } = computeCenteredTransform(initialScale, containerSize.width, containerSize.height);

      setTransform({ x, y, scale: initialScale });
      setIsInitialized(true);
      setZoomLevel(0);
    }
  }, [
    venue.map.width,
    venue.map.height,
    venue.venueId,
    containerSize.width,
    containerSize.height,
    isInitialized,
    totalSeatCount,
    seatBounds,
    computeCenteredTransform,
  ]);

  const visibleSeats = useMemo(() => {
    if (containerSize.width === 0 || containerSize.height === 0) {
      return [];
    }

    const padding = transform.scale < 0.5 ? 15 : 30;
    const viewLeft = (-transform.x - padding) / transform.scale;
    const viewRight = (containerSize.width - transform.x + padding) / transform.scale;
    const viewTop = (-transform.y - padding) / transform.scale;
    const viewBottom = (containerSize.height - transform.y + padding) / transform.scale;

    const MAX_SEATS =
      transform.scale < 0.15
        ? 6000
        : transform.scale < 0.3
        ? 9000
        : transform.scale < 0.5
        ? 15000
        : transform.scale < 0.8
        ? 22000
        : 32000;
    
    const selectedSeats: SelectedSeat[] = [];
    const otherSeats: SelectedSeat[] = [];
    
    for (let i = 0; i < allSeats.length; i++) {
      const seat = allSeats[i];
      
      if (selectedSeatIds.has(seat.id)) {
        selectedSeats.push(seat);
        continue;
      }
      
      if (
        seat.x >= viewLeft &&
        seat.x <= viewRight &&
        seat.y >= viewTop &&
        seat.y <= viewBottom
      ) {
        otherSeats.push(seat);
      }
    }
    
    if (selectedSeats.length + otherSeats.length > MAX_SEATS) {
      const targetOtherSeats = Math.max(1, MAX_SEATS - selectedSeats.length);
      const step = Math.max(1, Math.ceil(otherSeats.length / targetOtherSeats));
      
      const sampled: SelectedSeat[] = [...selectedSeats];
      for (let i = 0; i < otherSeats.length; i += step) {
        sampled.push(otherSeats[i]);
      }
      
      return sampled;
    }

    return [...selectedSeats, ...otherSeats];
  },     [allSeats, transform, containerSize, selectedSeatIds]);

  const zoomToSeat = useCallback(
    (seat: SelectedSeat) => {
      if (!containerRef.current) return;

      const rect = containerRef.current.getBoundingClientRect();
      const containerCenterX = rect.width / 2;
      const containerCenterY = rect.height / 2;

      const targetScale = 2;

      const svgX = seat.x;
      const svgY = seat.y;
      const newX = containerCenterX - svgX * targetScale;
      const newY = containerCenterY - svgY * targetScale;

      setTransform({ x: newX, y: newY, scale: targetScale });
      setZoomLevel(1);
      onZoomToSeat?.(seat);
    },
    [onZoomToSeat]
  );

  useEffect(() => {
    if (focusSeat) {
      setFocusedSeatId(focusSeat.id);
      onSeatFocus?.(focusSeat);
      zoomToSeat(focusSeat);
    }
  }, [focusSeat?.id, focusRequestId, zoomToSeat, focusSeat, onSeatFocus]);

  useEffect(() => {
    if (availableSeats.length === 0) {
      setKeyboardSeatIndex(null);
      return;
    }

    setKeyboardSeatIndex((prev) => {
      if (prev === null) return prev;
      return Math.min(prev, availableSeats.length - 1);
    });
  }, [availableSeats]);

  const handleSeatClick = useCallback(
    (seat: SelectedSeat, event?: React.MouseEvent) => {
      onSeatClick?.(seat);
      
      if (!event) return;
      
      if (seat.status === 'available' && zoomLevel === 2) {
        onSeatSelect(seat);
      } else if (seat.status === 'available' && zoomLevel < 2) {
        if (zoomLevel === 0) {
          zoomToSeat(seat);
        } else if (zoomLevel === 1) {
          if (!containerRef.current) return;
          const rect = containerRef.current.getBoundingClientRect();
          const containerCenterX = rect.width / 2;
          const containerCenterY = rect.height / 2;
          const targetScale = 4;
          const svgX = seat.x;
          const svgY = seat.y;
          const newX = containerCenterX - svgX * targetScale;
          const newY = containerCenterY - svgY * targetScale;
          setTransform({ x: newX, y: newY, scale: targetScale });
          setZoomLevel(2);
        }
      }
    },
    [onSeatSelect, onSeatClick, zoomToSeat, zoomLevel]
  );

  const handleSeatKeyDown = useCallback(
    (e: React.KeyboardEvent, seat: SelectedSeat) => {
      if (e.key === 'Enter') {
        e.preventDefault();
        if (seat.status === 'available') {
          onSeatSelect(seat);
          onSeatClick?.(seat);
        }
        return;
      }

      if (e.key === ' ') {
        e.preventDefault();
        handleSeatClick(seat);
      }
    },
    [handleSeatClick, onSeatSelect, onSeatClick]
  );

  const handleSeatFocus = useCallback(
    (seat: SelectedSeat) => {
      setFocusedSeatId(seat.id);
      onSeatFocus?.(seat);
    },
    [onSeatFocus]
  );

  const handleSeatMouseEnter = useCallback(
    (seat: SelectedSeat, event: React.MouseEvent) => {
      setHoveredSeat(seat);
      updateTooltipPosition(event);
    },
    []
  );

  const handleSeatMouseMove = useCallback(
    (event: React.MouseEvent) => {
      if (hoveredSeat) {
        updateTooltipPosition(event);
      }
    },
    [hoveredSeat]
  );

  const updateTooltipPosition = useCallback((event: React.MouseEvent | MouseEvent) => {
    if (tooltipUpdateRef.current !== null) {
      cancelAnimationFrame(tooltipUpdateRef.current);
    }
    
    tooltipUpdateRef.current = requestAnimationFrame(() => {
      if (containerRef.current) {
        const rect = containerRef.current.getBoundingClientRect();
        setTooltipPosition({
          x: event.clientX - rect.left,
          y: event.clientY - rect.top,
        });
      }
      tooltipUpdateRef.current = null;
    });
  }, []);

  useEffect(() => {
    if (hoveredSeat) {
      const handleGlobalMouseMove = (e: MouseEvent) => {
        updateTooltipPosition(e);
      };
      window.addEventListener('mousemove', handleGlobalMouseMove, { passive: true });
      return () => {
        window.removeEventListener('mousemove', handleGlobalMouseMove);
        if (tooltipUpdateRef.current !== null) {
          cancelAnimationFrame(tooltipUpdateRef.current);
        }
      };
    }
  }, [hoveredSeat, updateTooltipPosition]);

  const handleSeatMouseLeave = useCallback(() => {
    setHoveredSeat(null);
  }, []);

  const handleSeatBlur = useCallback(() => {
    setFocusedSeatId(null);
  }, []);

  const getTouchDistance = (touches: TouchList): number => {
    if (touches.length < 2) return 0;
    const dx = touches[0].clientX - touches[1].clientX;
    const dy = touches[0].clientY - touches[1].clientY;
    return Math.sqrt(dx * dx + dy * dy);
  };

  const updateTransform = useCallback((newTransform: { x: number; y: number; scale: number }) => {
    pendingTransformRef.current = newTransform;
    
    if (rafRef.current === null) {
      rafRef.current = requestAnimationFrame(() => {
        if (pendingTransformRef.current) {
          setTransform(pendingTransformRef.current);
          transformRef.current = pendingTransformRef.current;
          pendingTransformRef.current = null;
        }
        rafRef.current = null;
      });
    }
  }, []);

  const handleTouchStart = useCallback((e: React.TouchEvent) => {
    if (e.touches.length === 1) {
      setIsPanning(true);
      lastPanPointRef.current = { x: e.touches[0].clientX, y: e.touches[0].clientY };
    } else if (e.touches.length === 2) {
      setIsPanning(false);
      setLastTouchDistance(getTouchDistance(e.nativeEvent.touches));
    }
  }, []);

  const handleTouchMove = useCallback(
    (e: TouchEvent) => {
      e.preventDefault();
      setIsInteracting(true);
      if (e.touches.length === 1 && isPanning) {
        const currentPoint = { x: e.touches[0].clientX, y: e.touches[0].clientY };
        const prevPoint = lastPanPointRef.current;
        const deltaX = currentPoint.x - prevPoint.x;
        const deltaY = currentPoint.y - prevPoint.y;
        const currentTransform = transformRef.current;

        updateTransform({
          ...currentTransform,
          x: currentTransform.x + deltaX / currentTransform.scale,
          y: currentTransform.y + deltaY / currentTransform.scale,
        });
        lastPanPointRef.current = currentPoint;
      } else if (e.touches.length === 2) {
        const distance = getTouchDistance(e.touches);
        if (lastTouchDistance !== null && lastTouchDistance > 0) {
          const scaleChange = distance / lastTouchDistance;
          const newScale = Math.max(0.15, Math.min(3, transformRef.current.scale * scaleChange));
          
          if (containerRef.current) {
            const rect = containerRef.current.getBoundingClientRect();
            const { x, y } = computeCenteredTransform(newScale, rect.width, rect.height);

            updateTransform({
              scale: newScale,
              x,
              y,
            });
          }
        }
        setLastTouchDistance(distance);
      }
    },
    [computeCenteredTransform, isPanning, lastTouchDistance, updateTransform]
  );

  const handleTouchEnd = useCallback(() => {
    setIsPanning(false);
    setLastTouchDistance(null);

    setTimeout(() => setIsInteracting(false), 100);
  }, []);

  const handleMouseDown = useCallback((e: React.MouseEvent) => {
    if (e.button === 0) {
      const target = e.target as Element;
      if (target === containerRef.current || target === svgRef.current || target.tagName === 'svg') {
        setIsMousePanning(true);
        lastPanPointRef.current = { x: e.clientX, y: e.clientY };
        e.preventDefault();
      }
    }
  }, []);

  const clampTransform = useCallback(
    (x: number, y: number, scale: number) => {
      if (!containerRef.current) {
        return { x, y };
      }

      const rect = containerRef.current.getBoundingClientRect();
      const scaledWidth = venue.map.width * scale;
      const scaledHeight = venue.map.height * scale;

      let clampedX = x;
      let clampedY = y;

      if (scaledWidth <= rect.width) {
        clampedX = (rect.width - scaledWidth) / 2;
      } else {
        const minX = rect.width - scaledWidth;
        const maxX = 0;
        clampedX = Math.min(maxX, Math.max(minX, x));
      }

      if (scaledHeight <= rect.height) {
        clampedY = (rect.height - scaledHeight) / 2;
      } else {
        const minY = rect.height - scaledHeight;
        const maxY = 0;
        clampedY = Math.min(maxY, Math.max(minY, y));
      }

      return { x: clampedX, y: clampedY };
    },
    [venue.map.width, venue.map.height]
  );

  const handleWheel = useCallback(
    (e: WheelEvent) => {
      e.preventDefault();
      setIsInteracting(true);
      if (!containerRef.current) return;

      const rect = containerRef.current.getBoundingClientRect();

      const zoomFactor = e.deltaY > 0 ? 0.9 : 1.1;
      const currentTransform = transformRef.current;
      const newScale = Math.max(0.15, Math.min(5, currentTransform.scale * zoomFactor));

      const pointX = e.clientX - rect.left;
      const pointY = e.clientY - rect.top;

      const svgPointX = (pointX - currentTransform.x) / currentTransform.scale;
      const svgPointY = (pointY - currentTransform.y) / currentTransform.scale;

      let newX = pointX - svgPointX * newScale;
      let newY = pointY - svgPointY * newScale;

      const { x: clampedX, y: clampedY } = clampTransform(newX, newY, newScale);

      updateTransform({
        scale: newScale,
        x: clampedX,
        y: clampedY,
      });
      
      setTimeout(() => setIsInteracting(false), 150);
    },
    [clampTransform, updateTransform]
  );

  const handleDoubleClick = useCallback(
    (event: React.MouseEvent) => {
      const target = event.target as Element | null;
      if (!target || target.tagName.toLowerCase() !== 'circle') {
        return;
      }
      if (!containerRef.current) return;

      const containerRect = containerRef.current.getBoundingClientRect();

      let newScale: number;
      let newZoomLevel: 0 | 1 | 2;

      if (zoomLevel === 0) {
        newScale = 2;
        newZoomLevel = 1;
      } else if (zoomLevel === 1) {
        newScale = 4;
        newZoomLevel = 2;
      } else {
        newScale = 0.15;
        newZoomLevel = 0;
        const { x, y } = computeCenteredTransform(newScale, containerSize.width, containerSize.height);
        setTransform({ x, y, scale: newScale });
        setZoomLevel(newZoomLevel);
        return;
      }

      const { x, y } = computeCenteredTransform(newScale, containerRect.width, containerRect.height);

      updateTransform({ x, y, scale: newScale });
      setZoomLevel(newZoomLevel);
    },
    [zoomLevel, containerSize.width, containerSize.height, computeCenteredTransform, updateTransform]
  );

  const adaptiveSeatSize = useMemo(() => {
    const scale = transform.scale;
    const baseSize = 12;
    
    if (scale < 0.15) return 5;
    if (scale < 0.3) return 6;
    if (scale < 0.5) return 7;
    if (scale < 0.8) return 9;
    if (scale < 1.0) return 10;
    
    if (scale > 1.0) {
      const scaledSize = baseSize / Math.sqrt(scale);
      return Math.max(6, Math.min(12, scaledSize));
    }
    
    return baseSize;
  }, [transform.scale]);

  // Attach non-passive wheel and touchmove event listeners
  useEffect(() => {
    const container = containerRef.current;
    if (!container) return;

    container.addEventListener('wheel', handleWheel, { passive: false });
    container.addEventListener('touchmove', handleTouchMove, { passive: false });

    return () => {
      container.removeEventListener('wheel', handleWheel);
      container.removeEventListener('touchmove', handleTouchMove);
    };
  }, [handleWheel, handleTouchMove]);

  useEffect(() => {
    if (isMousePanning) {
      setIsInteracting(true);
      const handleGlobalMouseMove = (e: MouseEvent) => {
        const prevPoint = lastPanPointRef.current;
        const deltaX = e.clientX - prevPoint.x;
        const deltaY = e.clientY - prevPoint.y;
        const currentTransform = transformRef.current;

        updateTransform({
          ...currentTransform,
          x: currentTransform.x + deltaX / currentTransform.scale,
          y: currentTransform.y + deltaY / currentTransform.scale,
        });
        lastPanPointRef.current = { x: e.clientX, y: e.clientY };
      };

      const handleGlobalMouseUp = () => {
        setIsMousePanning(false);

        setTimeout(() => setIsInteracting(false), 100);
      };

      window.addEventListener('mousemove', handleGlobalMouseMove, { passive: true });
      window.addEventListener('mouseup', handleGlobalMouseUp);
      return () => {
        window.removeEventListener('mousemove', handleGlobalMouseMove);
        window.removeEventListener('mouseup', handleGlobalMouseUp);
      };
    }
  }, [isMousePanning, updateTransform]);

  const moveFocusBy = useCallback(
    (delta: 1 | -1) => {
      if (availableSeats.length === 0) return;

      setKeyboardSeatIndex((prev) => {
        const nextIndex =
          prev === null
            ? delta > 0
              ? 0
              : availableSeats.length - 1
            : (prev + delta + availableSeats.length) % availableSeats.length;
        const seat = availableSeats[nextIndex];
        if (seat) {
          setFocusedSeatId(seat.id);
          onSeatFocus?.(seat);
          zoomToSeat(seat);
        }
        return nextIndex;
      });
    },
    [availableSeats, onSeatFocus, zoomToSeat]
  );

  useEffect(() => {
    const isTypingTarget = (target: EventTarget | null) => {
      if (!(target instanceof HTMLElement)) return false;
      const tag = target.tagName.toLowerCase();
      if (target.isContentEditable) return true;
      return ['input', 'textarea', 'select'].includes(tag);
    };

    const handleKeyDown = (event: KeyboardEvent) => {
      if (isTypingTarget(event.target)) return;

      const key = event.key;
      const goNext = key === '>' || key === '.' || key === 'ArrowRight';
      const goPrev = key === '<' || key === ',' || key === 'ArrowLeft';

      if (goNext || goPrev) {
        event.preventDefault();
        moveFocusBy(goNext ? 1 : -1);
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [moveFocusBy]);

  return (
    <div
      ref={containerRef}
      className="relative w-full overflow-hidden bg-gray-100 dark:bg-gray-800 rounded-lg touch-none select-none"
      style={{ minHeight: '600px', height: '70vh' }}
      onTouchStart={handleTouchStart}
      onTouchEnd={handleTouchEnd}
      onMouseDown={handleMouseDown}
      onDoubleClick={handleDoubleClick}
    >
      <svg
        ref={svgRef}
        width={venue.map.width}
        height={venue.map.height}
        viewBox={`0 0 ${venue.map.width} ${venue.map.height}`}
        className={`absolute ${isInteracting ? '' : 'transition-transform duration-300 ease-out'}`}
        style={{
          width: `${venue.map.width}px`,
          height: `${venue.map.height}px`,
          transform: `translate(${transform.x}px, ${transform.y}px) scale(${transform.scale})`,
          transformOrigin: '0 0',
          willChange: isInteracting ? 'transform' : 'auto',
          contain: 'layout style paint',
        }}
        aria-label={`Seating map for ${venue.name}`}
        role="img"
      >
        {visibleSeats.map((seat) => (
          <SeatComponent
            key={seat.id}
            seat={seat}
            sectionId={seat.sectionId}
            sectionLabel={seat.sectionLabel}
            rowIndex={seat.rowIndex}
            isSelected={selectedSeatIds.has(seat.id)}
            isFocused={focusedSeatId === seat.id}
            seatSize={adaptiveSeatSize}
            heatMapEnabled={heatMapEnabled}
            onClick={(e) => handleSeatClick(seat, e)}
            onFocus={() => handleSeatFocus(seat)}
            onBlur={handleSeatBlur}
            onKeyDown={(e) => handleSeatKeyDown(e, seat)}
            onMouseEnter={(e) => handleSeatMouseEnter(seat, e)}
            onMouseMove={handleSeatMouseMove}
            onMouseLeave={handleSeatMouseLeave}
          />
        ))}
      </svg>
      {hoveredSeat && (
        <SeatTooltip seat={hoveredSeat} x={tooltipPosition.x} y={tooltipPosition.y} />
      )}
      <div className="absolute bottom-4 right-4 bg-black/50 text-white text-xs px-2 py-1 rounded">
        {Math.round(transform.scale * 100)}% • {visibleSeats.length.toLocaleString()} / {allSeats.length.toLocaleString()} seats
      </div>
    </div>
  );
});

