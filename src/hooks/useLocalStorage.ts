import { useState, useEffect } from 'react';
import { Location } from '../types';

export function useLocalStorage<T>(key: string, initialValue: T) {
  const [storedValue, setStoredValue] = useState<T>(() => {
    try {
      const item = window.localStorage.getItem(key);
      return item ? JSON.parse(item) : initialValue;
    } catch (error) {
      console.error(`Error reading localStorage key "${key}":`, error);
      return initialValue;
    }
  });

  const setValue = (value: T | ((val: T) => T)) => {
    try {
      const valueToStore = value instanceof Function ? value(storedValue) : value;
      setStoredValue(valueToStore);
      window.localStorage.setItem(key, JSON.stringify(valueToStore));
    } catch (error) {
      console.error(`Error setting localStorage key "${key}":`, error);
    }
  };

  return [storedValue, setValue] as const;
}

export function useLocations() {
  const [locations, setLocations] = useLocalStorage<Location[]>('travel-locations', []);

  const addLocation = (location: Omit<Location, 'id' | 'createdAt'>) => {
    const newLocation: Location = {
      ...location,
      id: Date.now().toString(),
      createdAt: new Date(),
    };
    setLocations(prev => [...prev, newLocation]);
  };

  const deleteLocation = (id: string) => {
    setLocations(prev => prev.filter(location => location.id !== id));
  };

  const updateLocation = (id: string, updates: Partial<Location>) => {
    setLocations(prev => 
      prev.map(location => 
        location.id === id ? { ...location, ...updates } : location
      )
    );
  };

  return {
    locations,
    addLocation,
    deleteLocation,
    updateLocation,
  };
} 