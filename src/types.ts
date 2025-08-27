export interface Location {
  id: number;
  name: string;
  latitude: number;
  longitude: number;
  date: string;
  description: string;
  photo?: string; // 写真のURL（Base64またはURL）
  createdAt: string;
}

export interface MapPosition {
  lat: number;
  lng: number;
  zoom: number;
} 