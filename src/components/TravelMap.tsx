import React, { useEffect, useRef } from 'react';
import { MapContainer, TileLayer, Marker, Popup, useMap, ZoomControl } from 'react-leaflet';
import L from 'leaflet';
import { Location } from '../types';
import { MapPin, Heart, Star, Camera, Coffee, ShoppingBag, Mountain, Castle } from 'lucide-react';

// Fix for default markers in React Leaflet
delete (L.Icon.Default.prototype as any)._getIconUrl;
L.Icon.Default.mergeOptions({
  iconRetinaUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-icon-2x.png',
  iconUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-icon.png',
  shadowUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-shadow.png',
});

// 楽しいアイコンの配列
const funIcons = ['🎯', '⭐', '📸', '☕', '🛍️', '🏔️', '🏰', '🌸', '🍜', '🎪', '🎨', '🎭', '🎢', '🎡', '🌊', '🍣'];

// カラフルなマーカーアイコンを作成
const createFunIcon = (color: string = '#667eea', emoji: string = '📍') => {
  return L.divIcon({
    html: `
      <div style="
        background: ${color};
        width: 40px;
        height: 40px;
        border-radius: 50%;
        border: 4px solid white;
        box-shadow: 0 4px 12px rgba(0,0,0,0.3);
        display: flex;
        align-items: center;
        justify-content: center;
        font-size: 20px;
        animation: bounce 2s infinite;
        cursor: pointer;
        transition: all 0.3s ease;
      ">
        ${emoji}
      </div>
      <style>
        @keyframes bounce {
          0%, 20%, 50%, 80%, 100% {
            transform: translateY(0);
          }
          40% {
            transform: translateY(-5px);
          }
          60% {
            transform: translateY(-3px);
          }
        }
      </style>
    `,
    className: 'fun-marker',
    iconSize: [40, 40],
    iconAnchor: [20, 40],
  });
};

// 場所の種類に基づいてアイコンと色を選択
const getLocationStyle = (locationName: string) => {
  const name = locationName.toLowerCase();
  
  if (name.includes('寺') || name.includes('神社') || name.includes('城')) {
    return { emoji: '🏰', color: '#8B4513' };
  }
  if (name.includes('山') || name.includes('富士')) {
    return { emoji: '🏔️', color: '#228B22' };
  }
  if (name.includes('タワー') || name.includes('スカイ')) {
    return { emoji: '🗼', color: '#FF6B6B' };
  }
  if (name.includes('公園') || name.includes('庭園')) {
    return { emoji: '🌸', color: '#FF69B4' };
  }
  if (name.includes('博物館') || name.includes('資料館')) {
    return { emoji: '🏛️', color: '#4682B4' };
  }
  if (name.includes('駅') || name.includes('空港')) {
    return { emoji: '🚉', color: '#32CD32' };
  }
  if (name.includes('温泉') || name.includes('湯')) {
    return { emoji: '♨️', color: '#FF8C00' };
  }
  if (name.includes('海') || name.includes('ビーチ')) {
    return { emoji: '🌊', color: '#00CED1' };
  }
  
  // デフォルト
  return { emoji: '📍', color: '#667eea' };
};

interface MapUpdaterProps {
  center: [number, number];
  zoom: number;
}

const MapUpdater: React.FC<MapUpdaterProps> = ({ center, zoom }) => {
  const map = useMap();
  
  useEffect(() => {
    map.setView(center, zoom);
  }, [center, zoom, map]);
  
  return null;
};

interface TravelMapProps {
  locations: Location[];
  selectedLocation: Location | null;
  onLocationSelect: (location: Location) => void;
}

export const TravelMap: React.FC<TravelMapProps> = ({
  locations,
  selectedLocation,
  onLocationSelect,
}) => {
  // 日本の中心（東京）をデフォルトに設定
  const defaultCenter: [number, number] = [36.2048, 138.2529]; // 日本の中心付近
  const defaultZoom = 6; // 日本全体が見えるズームレベル

  const formatDate = (dateString: string) => {
    const date = new Date(dateString);
    return date.toLocaleDateString('ja-JP', {
      year: 'numeric',
      month: 'long',
      day: 'numeric',
    });
  };

  const getMapCenter = (): [number, number] => {
    if (selectedLocation) {
      return [selectedLocation.latitude, selectedLocation.longitude];
    }
    
    if (locations.length > 0) {
      const avgLat = locations.reduce((sum, loc) => sum + loc.latitude, 0) / locations.length;
      const avgLng = locations.reduce((sum, loc) => sum + loc.longitude, 0) / locations.length;
      return [avgLat, avgLng];
    }
    
    return defaultCenter;
  };

  const getMapZoom = (): number => {
    if (selectedLocation) return 15;
    if (locations.length > 0) return 8; // 複数地点がある場合は日本全体が見えるレベル
    return defaultZoom;
  };

  // 日本の範囲を定義（緯度・経度）
  const japanBounds: [[number, number], [number, number]] = [
    [24.0, 122.0], // 南西端（沖縄）
    [46.0, 146.0]  // 北東端（北海道）
  ];

  return (
    <MapContainer
      center={getMapCenter()}
      zoom={getMapZoom()}
      style={{ height: '100vh', width: '100%' }}
      zoomControl={false} // デフォルトのズームコントロールを無効化
      minZoom={5} // 日本全体が見える最小ズーム
      maxZoom={18}
      maxBounds={japanBounds} // 日本の範囲に制限
      maxBoundsViscosity={1.0} // 境界を超えられないようにする
    >
      <MapUpdater center={getMapCenter()} zoom={getMapZoom()} />
      
      {/* 右上にズームコントロールを配置 */}
      <ZoomControl position="topright" />
      
      {/* カジュアルな地図スタイル */}
      <TileLayer
        attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
        url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
      />
      
      {locations.map((location, index) => {
        const isSelected = selectedLocation?.id === location.id;
        const style = getLocationStyle(location.name);
        const selectedStyle = isSelected ? { emoji: '❤️', color: '#FF4757' } : style;
        
        return (
          <Marker
            key={location.id}
            position={[location.latitude, location.longitude]}
            icon={createFunIcon(selectedStyle.color, selectedStyle.emoji)}
            eventHandlers={{
              click: () => onLocationSelect(location),
            }}
          >
            <Popup>
              <div style={{ 
                minWidth: '280px', 
                padding: '15px',
                borderRadius: '12px',
                background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
                color: 'white',
                boxShadow: '0 8px 32px rgba(0,0,0,0.3)'
              }}>
                <div style={{ 
                  display: 'flex', 
                  alignItems: 'center', 
                  marginBottom: '12px',
                  fontSize: '18px',
                  fontWeight: 'bold'
                }}>
                  <span style={{ marginRight: '8px', fontSize: '24px' }}>
                    {selectedStyle.emoji}
                  </span>
                  {location.name}
                </div>
                
                {/* 写真表示 */}
                {location.photo && (
                  <div style={{ 
                    marginBottom: '12px',
                    borderRadius: '8px',
                    overflow: 'hidden',
                    boxShadow: '0 4px 12px rgba(0,0,0,0.2)'
                  }}>
                    <img 
                      src={location.photo} 
                      alt={location.name}
                      style={{ 
                        width: '100%', 
                        height: '180px', 
                        objectFit: 'cover',
                        display: 'block'
                      }} 
                    />
                  </div>
                )}
                
                <div style={{ 
                  background: 'rgba(255,255,255,0.1)', 
                  padding: '8px', 
                  borderRadius: '8px',
                  marginBottom: '8px',
                  fontSize: '12px'
                }}>
                  📅 {formatDate(location.date)}
                </div>
                
                {location.description && (
                  <div style={{ 
                    background: 'rgba(255,255,255,0.1)', 
                    padding: '8px', 
                    borderRadius: '8px',
                    marginBottom: '8px',
                    fontSize: '14px',
                    lineHeight: '1.4'
                  }}>
                    💭 {location.description}
                  </div>
                )}
                
                <div style={{ 
                  fontSize: '11px', 
                  opacity: 0.8,
                  textAlign: 'center',
                  padding: '4px',
                  background: 'rgba(255,255,255,0.1)',
                  borderRadius: '6px'
                }}>
                  📍 {location.latitude.toFixed(6)}, {location.longitude.toFixed(6)}
                </div>
              </div>
            </Popup>
          </Marker>
        );
      })}
    </MapContainer>
  );
}; 