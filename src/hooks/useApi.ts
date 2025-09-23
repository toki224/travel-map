import { useEffect, useState } from 'react';
import { Location } from '../types';

type NewLocation = {
  name: string;
  latitude: number;
  longitude: number;
  date: string;
  description: string;
  photo?: string;
};

const STORAGE_KEY = 'travel-map-locations';

export function useLocationsApi() {
  const [locations, setLocations] = useState<Location[]>([]);
  const [loading, setLoading] = useState<boolean>(false);
  const [error, setError] = useState<string>('');

  // ローカルストレージからデータを読み込み
  const loadLocations = () => {
    try {
      const stored = localStorage.getItem(STORAGE_KEY);
      if (stored) {
        const data: Location[] = JSON.parse(stored);
        setLocations(data);
      }
    } catch (e) {
      console.error('Failed to load locations from localStorage:', e);
      setError('Failed to load data');
    }
  };

  // ローカルストレージにデータを保存
  const saveLocations = (newLocations: Location[]) => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(newLocations));
      setLocations(newLocations);
    } catch (e) {
      console.error('Failed to save locations to localStorage:', e);
      setError('Failed to save data');
    }
  };

  const fetchLocations = async () => {
    setLoading(true);
    setError('');
    try {
      loadLocations();
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Unknown error');
    } finally {
      setLoading(false);
    }
  };

  const addLocation = async (payload: NewLocation) => {
    setError('');
    try {
      const newLocation: Location = {
        id: Date.now().toString(), // 簡単なID生成
        name: payload.name,
        latitude: payload.latitude,
        longitude: payload.longitude,
        date: payload.date,
        description: payload.description,
        photo: payload.photo,
        createdAt: new Date().toISOString()
      };
      
      const updatedLocations = [newLocation, ...locations];
      saveLocations(updatedLocations);
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Failed to add location');
    }
  };

  const deleteLocation = async (id: string) => {
    setError('');
    try {
      const updatedLocations = locations.filter(l => l.id !== id);
      saveLocations(updatedLocations);
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Failed to delete location');
    }
  };

  useEffect(() => {
    fetchLocations();
  }, []);

  return { locations, loading, error, addLocation, deleteLocation, refetch: fetchLocations } as const;
} 