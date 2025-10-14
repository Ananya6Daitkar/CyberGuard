'use client';

import { useEffect, useRef, useState } from 'react';
import { MapContainer, TileLayer, GeoJSON, useMap, Marker, Popup } from 'react-leaflet';
import L from 'leaflet';
import 'leaflet/dist/leaflet.css';
import { completeIndiaGeoJSON } from '@/data/completeIndiaMap';
import { Hotspot, RiskLevel } from '@/types/fraud';
import { LEGAL_MARKER_CONFIG } from '@/types/legalTransformation';

// Fix for default markers in react-leaflet
delete (L.Icon.Default.prototype as any)._getIconUrl;
L.Icon.Default.mergeOptions({
  iconRetinaUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-icon-2x.png',
  iconUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-icon.png',
  shadowUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-shadow.png',
});

// Map bounds controller for India
const MapBoundsController = () => {
  const map = useMap();
  
  useEffect(() => {
    // Set bounds to complete legal India including POK, Aksai Chin
    const indiaBounds: [[number, number], [number, number]] = [
      [6.4627, 68.1097], // Southwest corner (Kanyakumari)
      [37.6, 97.25]      // Northeast corner (Arunachal Pradesh)
    ];
    
    map.setMaxBounds(indiaBounds);
    map.fitBounds(indiaBounds, { padding: [20, 20] });
    map.setMinZoom(4);
    map.setMaxZoom(12);
    map.setView([23.5, 78.9629], 5);
  }, [map]);
  
  return null;
};

// Create hotspot marker icons based on risk level
const createHotspotIcon = (riskLevel: RiskLevel) => {
  const riskColors = {
    [RiskLevel.CRITICAL]: '#ef4444', // red
    [RiskLevel.HIGH]: '#f59e0b',     // amber
    [RiskLevel.MEDIUM]: '#eab308',   // yellow
    [RiskLevel.LOW]: '#22c55e',      // green
  };

  const color = riskColors[riskLevel];
  
  // Calculate size based on risk level using LEGAL_MARKER_CONFIG
  let size: number;
  switch (riskLevel) {
    case RiskLevel.CRITICAL:
      size = LEGAL_MARKER_CONFIG.maxRadius;
      break;
    case RiskLevel.HIGH:
      size = Math.round(LEGAL_MARKER_CONFIG.maxRadius * 0.8);
      break;
    case RiskLevel.MEDIUM:
      size = LEGAL_MARKER_CONFIG.baseRadius;
      break;
    case RiskLevel.LOW:
    default:
      size = LEGAL_MARKER_CONFIG.minRadius;
      break;
  }
  
  return L.divIcon({
    html: `
      <div style="
        width: ${size}px;
        height: ${size}px;
        background-color: ${color};
        border: ${LEGAL_MARKER_CONFIG.strokeWidth}px solid white;
        border-radius: 50%;
        box-shadow: 0 0 10px ${color}66;
        opacity: ${LEGAL_MARKER_CONFIG.opacity};
      "></div>
    `,
    className: 'hotspot-marker',
    iconSize: [size, size],
    iconAnchor: [size / 2, size / 2],
    popupAnchor: [0, -size / 2]
  });
};

// Hotspots Layer Component
const HotspotsLayer: React.FC<{ hotspots: Hotspot[] }> = ({ hotspots }) => {
  const map = useMap();

  useEffect(() => {
    const markers: L.Marker[] = [];

    hotspots.forEach(hotspot => {
      const marker = L.marker(
        [hotspot.location.latitude, hotspot.location.longitude],
        { icon: createHotspotIcon(hotspot.riskLevel) }
      );

      // Simple popup with basic info
      const popupContent = `
        <div style="padding: 8px; min-width: 200px;">
          <h3 style="margin: 0 0 8px 0; color: #06b6d4; font-size: 14px; font-weight: bold;">
            ${hotspot.name}
          </h3>
          <div style="font-size: 12px; color: #64748b;">
            <p style="margin: 2px 0;"><strong>Location:</strong> ${hotspot.location.city}, ${hotspot.location.state}</p>
            <p style="margin: 2px 0;"><strong>Risk Level:</strong> ${hotspot.riskLevel}</p>
            <p style="margin: 2px 0;"><strong>Incidents:</strong> ${hotspot.incidentCount}</p>
            <p style="margin: 2px 0;"><strong>Total Amount:</strong> ₹${(hotspot.totalAmount / 100000).toFixed(1)}L</p>
          </div>
        </div>
      `;

      marker.bindPopup(popupContent);
      markers.push(marker);
      marker.addTo(map);
    });

    return () => {
      markers.forEach(marker => {
        map.removeLayer(marker);
      });
    };
  }, [map, hotspots]);

  return null;
};

// GeoJSON styling for India boundaries
const geoJSONStyle = {
  fillColor: 'rgba(6, 182, 212, 0.05)',
  weight: 1,
  opacity: 0.8,
  color: '#06b6d4',
  fillOpacity: 0.05
};

interface LegalMapProps {
  className?: string;
  height?: string;
  hotspots?: Hotspot[];
}

const LegalMap: React.FC<LegalMapProps> = ({ 
  className = '', 
  height = '600px',
  hotspots = []
}) => {
  const [isClient, setIsClient] = useState(false);
  const [mapHotspots, setMapHotspots] = useState<Hotspot[]>([]);

  useEffect(() => {
    setIsClient(true);
    
    // Load hotspots from API or use provided data
    if (hotspots.length === 0) {
      const fetchHotspots = async () => {
        try {
          const response = await fetch('/api/hotspots/details');
          if (response.ok) {
            const result = await response.json();
            if (result.success) {
              const data = result.data;
              const hotspotsWithDates = data.map((hotspot: any) => ({
                ...hotspot,
                lastIncidentDate: new Date(hotspot.lastIncidentDate)
              }));
              setMapHotspots(hotspotsWithDates);
            }
          }
        } catch (error) {
          console.error('Error fetching hotspots:', error);
          // Load mock data as fallback
          loadMockHotspots();
        }
      };
      fetchHotspots();
    } else {
      setMapHotspots(hotspots);
    }
  }, [hotspots]);

  const loadMockHotspots = async () => {
    try {
      const { mockHotspots } = await import('../../../data/mockHotspots');
      setMapHotspots(mockHotspots);
    } catch (error) {
      console.error('Failed to load mock hotspots:', error);
    }
  };

  if (!isClient) {
    return (
      <div 
        className={`bg-slate-900 border border-cyan-500/30 rounded-lg flex items-center justify-center ${className}`}
        style={{ height }}
      >
        <div className="text-cyan-400">Loading Legal Map...</div>
      </div>
    );
  }

  return (
    <div className={`relative ${className}`} style={{ height }}>
      <MapContainer
        center={[23.5, 78.9629]}
        zoom={5}
        style={{ height: '100%', width: '100%' }}
        className="rounded-lg border border-cyan-500/30"
        zoomControl={true}
        scrollWheelZoom={true}
      >
        <TileLayer
          url="https://{s}.basemaps.cartocdn.com/dark_all/{z}/{x}/{y}{r}.png"
          attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors &copy; <a href="https://carto.com/attributions">CARTO</a>'
        />
        
        <GeoJSON 
          data={completeIndiaGeoJSON as any} 
          style={geoJSONStyle}
        />
        
        <HotspotsLayer hotspots={mapHotspots} />
        
        <MapBoundsController />
      </MapContainer>
      
      {/* Simple legend */}
      <div className="absolute bottom-4 left-4 bg-slate-800/90 backdrop-blur-sm border border-cyan-500/30 rounded-lg p-3 z-[1000]">
        <h4 className="text-xs font-semibold text-cyan-400 mb-2">Risk Levels</h4>
        <div className="space-y-1">
          <div className="flex items-center space-x-2">
            <div className="w-3 h-3 bg-red-500 rounded-full"></div>
            <span className="text-xs text-gray-300">Critical</span>
          </div>
          <div className="flex items-center space-x-2">
            <div className="w-3 h-3 bg-amber-500 rounded-full"></div>
            <span className="text-xs text-gray-300">High</span>
          </div>
          <div className="flex items-center space-x-2">
            <div className="w-3 h-3 bg-yellow-500 rounded-full"></div>
            <span className="text-xs text-gray-300">Medium</span>
          </div>
          <div className="flex items-center space-x-2">
            <div className="w-3 h-3 bg-green-500 rounded-full"></div>
            <span className="text-xs text-gray-300">Low</span>
          </div>
        </div>
      </div>
    </div>
  );
};

export default LegalMap;