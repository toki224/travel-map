import React, { useState } from 'react';
import { Menu, X } from 'lucide-react';
import { Location } from '../types';
import { LocationForm } from './LocationForm';
import { LocationList } from './LocationList';

interface SidebarProps {
  locations: Location[];
  selectedLocation: Location | null;
  onLocationSelect: (location: Location) => void;
  onLocationDelete: (id: string) => void;
  onLocationAdd: (location: {
    name: string;
    latitude: number;
    longitude: number;
    date: string;
    description: string;
    photo?: string;
  }) => void;
}

export const Sidebar: React.FC<SidebarProps> = ({
  locations,
  selectedLocation,
  onLocationSelect,
  onLocationDelete,
  onLocationAdd,
}) => {
  const [isCollapsed, setIsCollapsed] = useState(false);

  const toggleSidebar = () => {
    setIsCollapsed(!isCollapsed);
  };

  return (
    <>
      <div className={`sidebar ${isCollapsed ? 'collapsed' : ''}`}>
        <div className="sidebar-header">
          <h1>🗾 日本旅行マップ</h1>
          <p>日本の旅行の思い出を地図に残しましょう</p>
        </div>
        
        <LocationForm onSubmit={onLocationAdd} />
        <LocationList
          locations={locations}
          selectedLocation={selectedLocation}
          onLocationSelect={onLocationSelect}
          onLocationDelete={onLocationDelete}
        />
      </div>
      
      <button
        className={`sidebar-toggle ${isCollapsed ? 'collapsed' : ''}`}
        onClick={toggleSidebar}
        title={isCollapsed ? 'サイドバーを開く' : 'サイドバーを閉じる'}
      >
        {isCollapsed ? <Menu size={20} /> : <X size={20} />}
      </button>
    </>
  );
}; 