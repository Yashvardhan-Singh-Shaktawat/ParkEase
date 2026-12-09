import React, { createContext, useContext, useState, useEffect, useCallback } from 'react';
import { apiFetch, API_BASE } from '../lib/api';
import { getClientId, loadJSON, saveJSON } from '../lib/storage';
import { syncEvent } from '../hooks/useSync';

const ParkingContext = createContext(null);

const FILTERS_KEY = 'parkease:filters';
const SEARCH_LOGS_KEY = 'parkease:searchLogs';

const DEFAULT_FILTERS = {
  city: 'Jaipur',
  zone: 'All',
  vehicleType: 'car',
  maxRate: 80,
  openNow: false,
  is24x7: false,
  amenities: [],
  sortBy: 'nearest',
};

export function ParkingProvider({ children }) {
  const [facilities, setFacilities] = useState([]);
  const [loadingFacilities, setLoadingFacilities] = useState(true);
  const [apiError, setApiError] = useState('');
  const [filters, setFilters] = useState(() => ({
    ...DEFAULT_FILTERS,
    ...loadJSON(FILTERS_KEY, {}),
  }));
  const [searchLogs, setSearchLogs] = useState(() => loadJSON(SEARCH_LOGS_KEY, []));
  const [slotStatesByLot, setSlotStatesByLot] = useState({});

  useEffect(() => {
    saveJSON(FILTERS_KEY, filters);
  }, [filters]);

  useEffect(() => {
    saveJSON(SEARCH_LOGS_KEY, searchLogs);
  }, [searchLogs]);

  useEffect(() => {
    let active = true;
    apiFetch('/facilities')
      .then((remote) => {
        if (active && Array.isArray(remote)) {
          setFacilities(remote);
          setApiError('');
        }
      })
      .catch((err) => {
        if (active) setApiError(`${err.message || 'Could not reach parking API'} (${API_BASE}/facilities)`);
      })
      .finally(() => {
        if (active) setLoadingFacilities(false);
      });
    return () => {
      active = false;
    };
  }, []);

  const refreshFacilities = useCallback(async () => {
    try {
      const remote = await apiFetch('/facilities');
      if (Array.isArray(remote) && remote.length > 0) {
        setFacilities(remote);
      }
    } catch {
      // keep existing
    }
  }, []);

  const fetchSlotStates = useCallback(async (facilityKey) => {
    try {
      const states = await apiFetch(`/slot-states/${facilityKey}`);
      setSlotStatesByLot((prev) => ({ ...prev, [facilityKey]: states }));
      return states;
    } catch {
      return [];
    }
  }, []);

  const logSearchEvent = useCallback((currentFilters, resultCount = 0, eventType = 'search', facilitySlug = undefined) => {
    const entry = {
      clientId: getClientId(),
      city: currentFilters.city || 'Jaipur',
      zone: currentFilters.zone || 'All',
      vehicleType: currentFilters.vehicleType || 'car',
      filters: {
        maxRate: currentFilters.maxRate,
        openNow: currentFilters.openNow,
        is24x7: currentFilters.is24x7,
        amenities: currentFilters.amenities,
        sortBy: currentFilters.sortBy,
      },
      resultCount,
      eventType,
      facilitySlug,
      createdAt: new Date().toISOString(),
    };
    setSearchLogs((prev) => [entry, ...prev].slice(0, 100));
    syncEvent('/search-logs', entry, 'POST');
  }, []);

  const updateFilters = useCallback((patch) => {
    setFilters((prev) => ({ ...prev, ...patch }));
  }, []);

  const resetFilters = useCallback(() => {
    setFilters(DEFAULT_FILTERS);
  }, []);

  return (
    <ParkingContext.Provider
      value={{
        facilities,
        loadingFacilities,
        apiError,
        filters,
        updateFilters,
        resetFilters,
        searchLogs,
        logSearchEvent,
        refreshFacilities,
        slotStatesByLot,
        fetchSlotStates,
      }}
    >
      {children}
    </ParkingContext.Provider>
  );
}

export function useParking() {
  const ctx = useContext(ParkingContext);
  if (!ctx) throw new Error('useParking must be used inside ParkingProvider');
  return ctx;
}

