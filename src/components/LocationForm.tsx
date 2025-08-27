import React, { useState, useRef } from 'react';
import { MapPin, Calendar, FileText, Globe, Camera, X } from 'lucide-react';

interface LocationFormProps {
  onSubmit: (location: {
    name: string;
    latitude: number;
    longitude: number;
    date: string;
    description: string;
    photo?: string;
  }) => void;
}

export const LocationForm: React.FC<LocationFormProps> = ({ onSubmit }) => {
  const [formData, setFormData] = useState({
    name: '',
    address: '',
    latitude: '',
    longitude: '',
    date: new Date().toISOString().split('T')[0],
    description: '',
    photo: '',
  });
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState('');
  const [photoPreview, setPhotoPreview] = useState<string>('');
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value }));
  };

  // 場所名から座標を自動取得
  const handleNameChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const { value } = e.target;
    setFormData(prev => ({ ...prev, name: value }));

    // 場所名が3文字以上で、緯度・経度が空の場合のみ実行
    if (value.length >= 3 && !formData.latitude && !formData.longitude) {
      try {
        setIsLoading(true);
        setError('');
        const coords = await geocodeLocation(value);
        setFormData(prev => ({
          ...prev,
          latitude: coords.lat.toString(),
          longitude: coords.lon.toString(),
          address: coords.displayName
        }));
      } catch (err) {
        // エラーは表示しない（ユーザーが手動で座標を入力できるため）
        console.log('自動座標取得に失敗:', err);
      } finally {
        setIsLoading(false);
      }
    }
  };

  // 写真アップロード処理
  const handlePhotoUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    // ファイルサイズチェック（5MB以下）
    if (file.size > 5 * 1024 * 1024) {
      setError('写真のサイズは5MB以下にしてください');
      return;
    }

    // ファイル形式チェック
    if (!file.type.startsWith('image/')) {
      setError('画像ファイルを選択してください');
      return;
    }

    const reader = new FileReader();
    reader.onload = (event) => {
      const result = event.target?.result as string;
      setPhotoPreview(result);
      setFormData(prev => ({ ...prev, photo: result }));
      setError('');
    };
    reader.readAsDataURL(file);
  };

  // 写真削除
  const handlePhotoRemove = () => {
    setPhotoPreview('');
    setFormData(prev => ({ ...prev, photo: '' }));
    if (fileInputRef.current) {
      fileInputRef.current.value = '';
    }
  };

  // 写真アップロードボタンクリック
  const handlePhotoButtonClick = () => {
    fileInputRef.current?.click();
  };

  const geocodeLocation = async (query: string) => {
    try {
      // より具体的なクエリで検索（場所名 + 日本）
      const searchQuery = `${query} 日本`;
      const response = await fetch(
        `https://nominatim.openstreetmap.org/search?format=json&q=${encodeURIComponent(searchQuery)}&countrycodes=jp&limit=5&addressdetails=1`
      );
      
      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`);
      }
      
      const data = await response.json();
      
      if (data && data.length > 0) {
        // 最初の結果を使用
        return {
          lat: parseFloat(data[0].lat),
          lon: parseFloat(data[0].lon),
          displayName: data[0].display_name,
        };
      }
      throw new Error('場所が見つかりませんでした。緯度・経度を直接入力してください。');
    } catch (error) {
      console.error('Geocoding error:', error);
      throw new Error('場所の検索に失敗しました。緯度・経度を直接入力してください。');
    }
  };

  const geocodeAddress = async (address: string) => {
    try {
      // より具体的なクエリで検索
      const query = `${address} 日本`;
      const response = await fetch(
        `https://nominatim.openstreetmap.org/search?format=json&q=${encodeURIComponent(query)}&countrycodes=jp&limit=3&addressdetails=1`
      );
      
      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`);
      }
      
      const data = await response.json();
      
      if (data && data.length > 0) {
        // 最初の結果を使用
        return {
          lat: parseFloat(data[0].lat),
          lon: parseFloat(data[0].lon),
        };
      }
      throw new Error('住所が見つかりませんでした。緯度・経度を直接入力してください。');
    } catch (error) {
      console.error('Geocoding error:', error);
      throw new Error('住所の変換に失敗しました。緯度・経度を直接入力してください。');
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setIsLoading(true);

    try {
      let lat = parseFloat(formData.latitude);
      let lng = parseFloat(formData.longitude);

      // If coordinates are not provided, try to geocode the address
      if ((!lat || !lng) && formData.address) {
        const coords = await geocodeAddress(formData.address);
        lat = coords.lat;
        lng = coords.lon;
      }

      if (!lat || !lng) {
        throw new Error('座標または有効な住所を入力してください');
      }

      if (!formData.name.trim()) {
        throw new Error('場所名は必須です');
      }

      onSubmit({
        name: formData.name.trim(),
        latitude: lat,
        longitude: lng,
        date: formData.date,
        description: formData.description.trim(),
        photo: formData.photo || undefined,
      });

      // Reset form
      setFormData({
        name: '',
        address: '',
        latitude: '',
        longitude: '',
        date: new Date().toISOString().split('T')[0],
        description: '',
        photo: '',
      });
      setPhotoPreview('');
      if (fileInputRef.current) {
        fileInputRef.current.value = '';
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : 'エラーが発生しました');
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <form onSubmit={handleSubmit} className="add-location-form">
      <h3 style={{ marginBottom: '15px', color: '#333' }}>新しい場所を追加</h3>
      
      {error && (
        <div style={{ 
          background: '#ffebee', 
          color: '#c62828', 
          padding: '10px', 
          borderRadius: '6px', 
          marginBottom: '15px',
          fontSize: '14px'
        }}>
          {error}
        </div>
      )}

      <div className="form-group">
        <label htmlFor="name">
          <MapPin size={16} style={{ marginRight: '5px', verticalAlign: 'middle' }} />
          場所名 * {isLoading && <span style={{ fontSize: '12px', color: '#666' }}>(座標を検索中...)</span>}
        </label>
        <input
          type="text"
          id="name"
          name="name"
          value={formData.name}
          onChange={handleNameChange}
          placeholder="例: 東京タワー"
          required
        />
        <p style={{ fontSize: '12px', color: '#666', marginTop: '5px' }}>
          💡 場所名を入力すると自動的に座標が取得されます
        </p>
      </div>

      <div className="form-group">
        <label htmlFor="address">
          <Globe size={16} style={{ marginRight: '5px', verticalAlign: 'middle' }} />
          住所
        </label>
        <input
          type="text"
          id="address"
          name="address"
          value={formData.address}
          onChange={handleInputChange}
          placeholder="例: 東京都港区芝公園4-2-8"
        />
      </div>

      <div style={{ display: 'flex', gap: '10px', alignItems: 'flex-end' }}>
        <div className="form-group" style={{ flex: 1 }}>
          <label htmlFor="latitude">緯度</label>
          <input
            type="number"
            id="latitude"
            name="latitude"
            value={formData.latitude}
            onChange={handleInputChange}
            placeholder="35.6586"
            step="any"
          />
        </div>
        <div className="form-group" style={{ flex: 1 }}>
          <label htmlFor="longitude">経度</label>
          <input
            type="number"
            id="longitude"
            name="longitude"
            value={formData.longitude}
            onChange={handleInputChange}
            placeholder="139.7454"
            step="any"
          />
        </div>
        <button
          type="button"
          onClick={async () => {
            if (formData.name) {
              try {
                setIsLoading(true);
                setError('');
                const coords = await geocodeLocation(formData.name);
                setFormData(prev => ({
                  ...prev,
                  latitude: coords.lat.toString(),
                  longitude: coords.lon.toString(),
                  address: coords.displayName
                }));
              } catch (err) {
                setError(err instanceof Error ? err.message : '座標の取得に失敗しました');
              } finally {
                setIsLoading(false);
              }
            }
          }}
          disabled={isLoading || !formData.name}
          style={{
            padding: '8px 12px',
            background: '#667eea',
            color: 'white',
            border: 'none',
            borderRadius: '4px',
            fontSize: '12px',
            cursor: 'pointer',
            whiteSpace: 'nowrap'
          }}
        >
          🔍 再検索
        </button>
      </div>

      <div className="form-group">
        <label htmlFor="date">
          <Calendar size={16} style={{ marginRight: '5px', verticalAlign: 'middle' }} />
          訪問日
        </label>
        <input
          type="date"
          id="date"
          name="date"
          value={formData.date}
          onChange={handleInputChange}
        />
      </div>

      {/* 写真アップロードセクション */}
      <div className="form-group">
        <label>
          <Camera size={16} style={{ marginRight: '5px', verticalAlign: 'middle' }} />
          写真
        </label>
        
        {/* 写真プレビュー */}
        {photoPreview && (
          <div style={{ 
            position: 'relative', 
            marginBottom: '10px',
            borderRadius: '8px',
            overflow: 'hidden',
            boxShadow: '0 2px 8px rgba(0,0,0,0.1)'
          }}>
            <img 
              src={photoPreview} 
              alt="プレビュー" 
              style={{ 
                width: '100%', 
                height: '200px', 
                objectFit: 'cover',
                display: 'block'
              }} 
            />
            <button
              type="button"
              onClick={handlePhotoRemove}
              style={{
                position: 'absolute',
                top: '8px',
                right: '8px',
                background: 'rgba(255,255,255,0.9)',
                border: 'none',
                borderRadius: '50%',
                width: '30px',
                height: '30px',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                cursor: 'pointer',
                boxShadow: '0 2px 4px rgba(0,0,0,0.2)'
              }}
            >
              <X size={16} color="#ff4757" />
            </button>
          </div>
        )}

        {/* 写真アップロードボタン */}
        <button
          type="button"
          onClick={handlePhotoButtonClick}
          style={{
            width: '100%',
            padding: '12px',
            background: photoPreview ? '#667eea' : 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
            color: 'white',
            border: 'none',
            borderRadius: '6px',
            fontSize: '14px',
            cursor: 'pointer',
            transition: 'all 0.3s ease',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            gap: '8px'
          }}
        >
          <Camera size={16} />
          {photoPreview ? '写真を変更' : '写真をアップロード'}
        </button>
        
        <input
          ref={fileInputRef}
          type="file"
          accept="image/*"
          onChange={handlePhotoUpload}
          style={{ display: 'none' }}
        />
        
        <p style={{ 
          fontSize: '12px', 
          color: '#666', 
          marginTop: '5px',
          textAlign: 'center'
        }}>
          📸 JPG, PNG, GIF形式（5MB以下）
        </p>
      </div>

      <div className="form-group">
        <label htmlFor="description">
          <FileText size={16} style={{ marginRight: '5px', verticalAlign: 'middle' }} />
          メモ
        </label>
        <textarea
          id="description"
          name="description"
          value={formData.description}
          onChange={handleInputChange}
          placeholder="思い出や感想を書いてください..."
          rows={3}
        />
      </div>

      <button 
        type="submit" 
        className="add-button"
        disabled={isLoading}
      >
        {isLoading ? '追加中...' : '場所を追加'}
      </button>
    </form>
  );
}; 