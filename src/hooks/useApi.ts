import { useEffect, useState } from 'react';
import { Location } from '../types';

const API_BASE = import.meta.env.VITE_API_BASE_URL ?? 'http://127.0.0.1:8000';

type NewLocation = {
  name: string;
  latitude: number;
  longitude: number;
  date: string;
  description: string;
  photo?: string;
};

export function useLocationsApi() {
  const [locations, setLocations] = useState<Location[]>([]);
  const [loading, setLoading] = useState<boolean>(false);
  const [error, setError] = useState<string>('');

  const fetchLocations = async () => {
    setLoading(true);
    setError('');
    try {
      const res = await fetch(`${API_BASE}/locations`);
      if (!res.ok) throw new Error('Failed to fetch locations');
      const data: Location[] = await res.json();
      setLocations(data);
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Unknown error');
    } finally {
      setLoading(false);
    }
  };

  const addLocation = async (payload: NewLocation) => {
    setError('');
    const res = await fetch(`${API_BASE}/locations`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload),
    });
    if (!res.ok) throw new Error('Failed to add location');
    const created: Location = await res.json();
    setLocations(prev => [created, ...prev]);
  };

  const deleteLocation = async (id: number) => {
    setError('');
    const res = await fetch(`${API_BASE}/locations/${id}`, { method: 'DELETE' });
    if (!res.ok) throw new Error('Failed to delete location');
    setLocations(prev => prev.filter(l => l.id !== id));
  };

  useEffect(() => {
    fetchLocations();
  }, []);

  return { locations, loading, error, addLocation, deleteLocation, refetch: fetchLocations } as const;
} 