import React from 'react';
import { Location } from '../types';
import { Trash2, MapPin, Calendar, Camera } from 'lucide-react';

interface LocationListProps {
  locations: Location[];
  selectedLocation: Location | null;
  onLocationSelect: (location: Location) => void;
  onLocationDelete: (id: number) => void;
}

export const LocationList: React.FC<LocationListProps> = ({
  locations,
  selectedLocation,
  onLocationSelect,
  onLocationDelete,
}) => {
  const formatDate = (dateString: string) => {
    const date = new Date(dateString);
    return date.toLocaleDateString('ja-JP', {
      year: 'numeric',
      month: 'long',
      day: 'numeric',
    });
  };

  const handleDelete = (e: React.MouseEvent, id: number) => {
    e.stopPropagation();
    if (window.confirm('この場所を削除しますか？')) {
      onLocationDelete(id);
    }
  };

  if (locations.length === 0) {
    return (
      <div className="locations-list">
        <div className="empty-state">
          <MapPin size={48} style={{ marginBottom: '15px', opacity: 0.5 }} />
          <h3>まだ日本の場所が登録されていません</h3>
          <p>左側のフォームから日本の観光地を追加してください</p>
        </div>
      </div>
    );
  }

  return (
    <div className="locations-list">
      <h3 style={{ marginBottom: '15px', color: '#333' }}>
        登録済みの場所 ({locations.length})
      </h3>
      {locations
        .sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime())
        .map((location) => (
          <div
            key={location.id}
            className={`location-item ${selectedLocation?.id === location.id ? 'selected' : ''}`}
            onClick={() => onLocationSelect(location)}
          >
            {/* 写真サムネイル */}
            {location.photo && (
              <div style={{ 
                marginBottom: '10px',
                borderRadius: '6px',
                overflow: 'hidden',
                boxShadow: '0 2px 4px rgba(0,0,0,0.1)'
              }}>
                <img 
                  src={location.photo} 
                  alt={location.name}
                  style={{ 
                    width: '100%', 
                    height: '120px', 
                    objectFit: 'cover',
                    display: 'block'
                  }} 
                />
              </div>
            )}
            
            <div className="location-name">
              <MapPin size={16} style={{ marginRight: '5px', verticalAlign: 'middle' }} />
              {location.name}
            </div>
            <div className="location-date">
              <Calendar size={14} style={{ marginRight: '3px', verticalAlign: 'middle' }} />
              {formatDate(location.date)}
            </div>
            {location.description && (
              <div className="location-description">{location.description}</div>
            )}
            
            {/* 写真がある場合のアイコン表示 */}
            {location.photo && (
              <div style={{ 
                display: 'flex', 
                alignItems: 'center', 
                fontSize: '12px', 
                color: '#667eea',
                marginTop: '5px'
              }}>
                <Camera size={12} style={{ marginRight: '3px' }} />
                写真あり
              </div>
            )}
            
            <button
              className="delete-button"
              onClick={(e) => handleDelete(e, location.id)}
              title="削除"
            >
              <Trash2 size={12} style={{ marginRight: '3px', verticalAlign: 'middle' }} />
              削除
            </button>
          </div>
        ))}
    </div>
  );
}; 