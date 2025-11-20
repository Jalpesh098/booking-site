import { useState, useMemo } from 'react';
import { useEventType } from '../hooks/useEventType';
import type { EventType } from '../types/event';

interface EventTypeManagerProps {
  selectedEventTypeId: string | null;
  onEventTypeChange: (eventTypeId: string | null) => void;
}

export function EventTypeManager({
  selectedEventTypeId,
  onEventTypeChange,
}: EventTypeManagerProps) {
  const { eventTypes, updateEventTypes } = useEventType();

  const [showManager, setShowManager] = useState(false);
  const [editingEventType, setEditingEventType] = useState<EventType | null>(null);

  const selectedEventType = useMemo(
    () => eventTypes.find((et) => et.id === selectedEventTypeId) || eventTypes[0],
    [eventTypes, selectedEventTypeId]
  );

  const handleEventTypeSelect = (eventTypeId: string) => {
    onEventTypeChange(eventTypeId === 'default' ? null : eventTypeId);
  };

  const handleEditEventType = (eventType: EventType) => {
    setEditingEventType(eventType);
    setShowManager(true);
  };

  const handleSaveEventType = (updated: EventType) => {
    const updatedTypes = eventTypes.map((et) => (et.id === updated.id ? updated : et));
    updateEventTypes(updatedTypes);
    setEditingEventType(null);
    setShowManager(false);
  };

  return (
    <div className="bg-white dark:bg-gray-800 rounded-lg border border-gray-200 dark:border-gray-700 p-4">
      <div className="flex items-center justify-between mb-4">
        <h3 className="text-lg font-semibold text-gray-900 dark:text-gray-100">Event Type</h3>
        <button
          onClick={() => setShowManager(!showManager)}
          className="text-xs px-2 py-1 rounded bg-gray-200 dark:bg-gray-700 text-gray-700 dark:text-gray-200 hover:bg-gray-300 dark:hover:bg-gray-600 transition-colors"
        >
          {showManager ? 'Hide' : 'Manage'}
        </button>
      </div>

      {!showManager ? (
        <div className="space-y-2">
          <div className="flex flex-wrap gap-2">
            {eventTypes.map((eventType) => (
              <button
                key={eventType.id}
                onClick={() => handleEventTypeSelect(eventType.id)}
                className={`px-3 py-2 rounded-md text-sm font-medium transition-colors ${
                  selectedEventTypeId === eventType.id || (eventType.id === 'default' && !selectedEventTypeId)
                    ? 'bg-blue-600 text-white'
                    : 'bg-gray-200 dark:bg-gray-700 text-gray-700 dark:text-gray-200 hover:bg-gray-300 dark:hover:bg-gray-600'
                }`}
                style={{
                  borderLeft: `4px solid ${eventType.color}`,
                }}
              >
                {eventType.name}
              </button>
            ))}
          </div>
          {selectedEventType && selectedEventType.description && (
            <p className="text-xs text-gray-600 dark:text-gray-400 mt-2">
              {selectedEventType.description}
            </p>
          )}
        </div>
      ) : (
        <div className="space-y-4">
          <div className="text-sm text-gray-600 dark:text-gray-400">
            Select an event type to configure seat availability and pricing for different event types.
          </div>
          <div className="space-y-2">
            {eventTypes.map((eventType) => (
              <div
                key={eventType.id}
                className="flex items-center justify-between p-3 bg-gray-50 dark:bg-gray-900 rounded-lg border border-gray-200 dark:border-gray-700"
              >
                <div className="flex items-center gap-3">
                  <div
                    className="w-4 h-4 rounded"
                    style={{ backgroundColor: eventType.color }}
                  />
                  <div>
                    <div className="font-medium text-gray-900 dark:text-gray-100">
                      {eventType.name}
                    </div>
                    {eventType.description && (
                      <div className="text-xs text-gray-600 dark:text-gray-400">
                        {eventType.description}
                      </div>
                    )}
                  </div>
                </div>
                <button
                  onClick={() => handleEditEventType(eventType)}
                  className="text-xs px-2 py-1 rounded bg-blue-600 text-white hover:bg-blue-700 transition-colors"
                >
                  Edit
                </button>
              </div>
            ))}
          </div>
        </div>
      )}

      {editingEventType && (
        <EventTypeEditor
          eventType={editingEventType}
          onSave={handleSaveEventType}
          onCancel={() => {
            setEditingEventType(null);
            setShowManager(false);
          }}
        />
      )}
    </div>
  );
}

interface EventTypeEditorProps {
  eventType: EventType;
  onSave: (eventType: EventType) => void;
  onCancel: () => void;
}

function EventTypeEditor({ eventType, onSave, onCancel }: EventTypeEditorProps) {
  const [name, setName] = useState(eventType.name);
  const [description, setDescription] = useState(eventType.description || '');
  const [color, setColor] = useState(eventType.color);

  const handleSave = () => {
    onSave({
      ...eventType,
      name,
      description,
      color,
    });
  };

  return (
    <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
      <div className="bg-white dark:bg-gray-800 rounded-lg p-6 max-w-md w-full">
        <h3 className="text-lg font-semibold mb-4 text-gray-900 dark:text-gray-100">
          Edit Event Type
        </h3>
        <div className="space-y-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
              Name
            </label>
            <input
              type="text"
              value={name}
              onChange={(e) => setName(e.target.value)}
              className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-md bg-white dark:bg-gray-700 text-gray-900 dark:text-gray-100"
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
              Description
            </label>
            <textarea
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-md bg-white dark:bg-gray-700 text-gray-900 dark:text-gray-100"
              rows={2}
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
              Color
            </label>
            <input
              type="color"
              value={color}
              onChange={(e) => setColor(e.target.value)}
              className="w-full h-10 border border-gray-300 dark:border-gray-600 rounded-md"
            />
          </div>
        </div>
        <div className="flex gap-2 mt-6">
          <button
            onClick={handleSave}
            className="flex-1 px-4 py-2 bg-blue-600 text-white rounded-md hover:bg-blue-700 transition-colors"
          >
            Save
          </button>
          <button
            onClick={onCancel}
            className="flex-1 px-4 py-2 bg-gray-200 dark:bg-gray-700 text-gray-700 dark:text-gray-200 rounded-md hover:bg-gray-300 dark:hover:bg-gray-600 transition-colors"
          >
            Cancel
          </button>
        </div>
      </div>
    </div>
  );
}

