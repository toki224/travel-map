import React from 'react';
import { Sidebar } from './components/Sidebar';
import { TravelMap } from './components/TravelMap';
import { useLocationsApi } from './hooks/useApi';
import './index.css';
import { Location } from './types';

function App() {
  const { locations, addLocation, deleteLocation } = useLocationsApi();
  const [selectedLocation, setSelectedLocation] = React.useState<Location | null>(null);

  const handleLocationAdd = (locationData: {
    name: string;
    latitude: number;
    longitude: number;
    date: string;
    description: string;
    photo?: string;
  }) => {
    addLocation(locationData);
  };

  const handleLocationSelect = (location: Location) => {
    setSelectedLocation(location);
  };

  const handleLocationDelete = (id: number) => {
    deleteLocation(id);
    if (selectedLocation?.id === id) {
      setSelectedLocation(null);
    }
  };

  return (
    <div className="App">
      <Sidebar
        locations={locations}
        selectedLocation={selectedLocation}
        onLocationSelect={handleLocationSelect}
        onLocationDelete={handleLocationDelete}
        onLocationAdd={handleLocationAdd}
      />
      <TravelMap
        locations={locations}
        selectedLocation={selectedLocation}
        onLocationSelect={handleLocationSelect}
      />
    </div>
  );
}

export default App; 