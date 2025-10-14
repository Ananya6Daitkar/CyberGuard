'use client';

import { useEffect, useRef, useState } from 'react';
import dynamic from 'next/dynamic';
import { MapContainer, TileLayer, GeoJSON, useMap, Marker, Popup } from 'react-leaflet';
import L from 'leaflet';
import 'leaflet/dist/leaflet.css';
import 'leaflet.markercluster/dist/MarkerCluster.css';
import 'leaflet.markercluster/dist/MarkerCluster.Default.css';
import '@/styles/map.css';
import { completeIndiaGeoJSON } from '@/data/completeIndiaMap';
import { FraudIncident, FraudType, SeverityLevel, Hotspot, RiskLevel } from '@/types/fraud';
import { PythonHotspotsLayer, usePythonHotspots } from './PythonHotspotsLayer';
import { SimpleHotspot } from '@/lib/hotspotUtils';
import { EnhancedTileLayer } from './EnhancedTileLayer';
import { TileProviderControl } from './TileProviderControl';
import { TileProviderName } from '@/types/tileProvider';
import { useTileProvider } from '@/hooks/useTileProvider';
import { EnhancedHeatmapLayer } from './EnhancedHeatmapLayer';
import { HeatmapController } from './HeatmapController';
import { HeatmapConfig, CYBERSECURITY_HEATMAP_CONFIG } from '@/types/heatmap';
import { LayerControlPanel, LayerControlState } from './LayerControlPanel';
import { FloatingMapControls } from './FloatingMapControls';
import { ScatteredHotspotsLayer } from './ScatteredHotspotsLayer';
import { BanksLayer } from './BanksLayer';
import { PoliceStationsLayer } from './PoliceStationsLayer';
import { ATMsLayer } from './ATMsLayer';
import POIDetailsModal, { POIItem } from './POIDetailsModal';
import { BankLocation, PoliceStation, ATMLocation } from '@/types/poi';
import { UserLocationLayer } from './UserLocationLayer';
import { LocationControl } from './LocationControl';
// Import will be done dynamically to avoid SSR issues

// Fix for default markers in react-leaflet
delete (L.Icon.Default.prototype as any)._getIconUrl;
L.Icon.Default.mergeOptions({
  iconRetinaUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-icon-2x.png',
  iconUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-icon.png',
  shadowUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-shadow.png',
});

// Map bounds controller to ensure India is properly centered
const MapBoundsController = () => {
  const map = useMap();
  
  useEffect(() => {
    // Set bounds to complete legal India as per official Government of India map
    const indiaBounds: [[number, number], [number, number]] = [
      [6.4627, 68.1097], // Southwest corner (Kanyakumari)
      [37.6, 97.25]      // Northeast corner (complete Kashmir, Ladakh, Arunachal Pradesh)
    ];
    
    // Set max bounds to prevent panning outside India
    map.setMaxBounds(indiaBounds);
    
    // Fit bounds with responsive padding
    const isMobile = window.innerWidth < 768;
    const padding: [number, number] = isMobile ? [10, 10] : [20, 20];
    
    map.fitBounds(indiaBounds, {
      padding: padding,
      maxZoom: isMobile ? 5 : 6
    });
    
    // Set zoom constraints
    map.setMinZoom(4);
    map.setMaxZoom(12);
    
    // Center view to show complete legal India including Kashmir and all territories
    map.setView([23.5, 78.9629], isMobile ? 4 : 5);
    
  }, [map]);
  
  return null;
};

// Custom marker icons for different legal service types and priority levels
const createCustomIcon = (fraudType: FraudType, severity: SeverityLevel) => {
  const colors = {
    [SeverityLevel.CRITICAL]: '#ef4444', // red-500 - High priority legal services
    [SeverityLevel.HIGH]: '#f59e0b', // amber-500 - Medium priority
    [SeverityLevel.MEDIUM]: '#eab308', // yellow-500 - Standard services
    [SeverityLevel.LOW]: '#22c55e', // green-500 - Basic services
  };

  const typeSymbols = {
    [FraudType.ATM]: '⚖️', // Court services
    [FraudType.UPI]: '🏛️', // Legal aid centers
    [FraudType.CARD]: '👮', // Police stations
    [FraudType.NET_BANKING]: '📋', // Legal documentation
  };

  const color = colors[severity];
  const symbol = typeSymbols[fraudType];

  return L.divIcon({
    html: `
      <div class="legal-marker ${severity.toLowerCase()}" style="
        width: 24px;
        height: 24px;
        background-color: ${color};
        border: 2px solid ${color === '#ef4444' ? '#dc2626' : color === '#f59e0b' ? '#d97706' : color === '#eab308' ? '#ca8a04' : '#16a34a'};
        border-radius: 50%;
        display: flex;
        align-items: center;
        justify-content: center;
        font-size: 12px;
        box-shadow: 0 0 15px ${color}66;
        animation: pulse-legal 2s infinite;
      ">
        ${symbol}
      </div>
    `,
    className: 'custom-div-icon',
    iconSize: [24, 24],
    iconAnchor: [12, 12],
    popupAnchor: [0, -12]
  });
};

interface LegalJurisdictionMapProps {
  className?: string;
  height?: string;
  showHeatmap?: boolean;
  showMarkers?: boolean;
  showHotspots?: boolean;
  showPythonHotspots?: boolean; // New: Show ML-predicted legal service hotspots from Python backend
  showScatteredHotspots?: boolean; // New: Show scattered legal service points
  showBanks?: boolean; // New: Show bank locations
  showPoliceStations?: boolean; // New: Show police station locations
  showATMs?: boolean; // New: Show ATM locations
  incidents?: FraudIncident[];
  hotspots?: Hotspot[];
  tileProvider?: TileProviderName;
  enableTileFallback?: boolean;
  mapboxAccessToken?: string;
  showTileProviderControl?: boolean;
  heatmapConfig?: Partial<HeatmapConfig>;
  showHeatmapControls?: boolean;
  onHeatmapError?: (error: Error) => void;
  // Layer control props
  showLayerControls?: boolean;
  layerControlPosition?: 'top-left' | 'top-right' | 'bottom-left' | 'bottom-right';
  layerControlCollapsible?: boolean;
  layerControlDefaultCollapsed?: boolean;
  onLayerStateChange?: (layerState: LayerControlState) => void;
  // GPS location props
  showUserLocation?: boolean;
  enableLocationControl?: boolean;
  locationControlPosition?: 'top-left' | 'top-right' | 'bottom-left' | 'bottom-right';
  showLocationAccuracy?: boolean;
  followUserLocation?: boolean;
  onLocationFound?: (position: { latitude: number; longitude: number; accuracy: number }) => void;
  onLocationError?: (error: { code: number; message: string }) => void;
}

// Hotspot Details Modal Component
const HotspotModal: React.FC<{
  hotspot: Hotspot | null;
  isOpen: boolean;
  onClose: () => void;
}> = ({ hotspot, isOpen, onClose }) => {
  if (!isOpen || !hotspot) return null;

  const riskColors = {
    [RiskLevel.CRITICAL]: 'text-red-400 bg-red-500/20',
    [RiskLevel.HIGH]: 'text-amber-400 bg-amber-500/20',
    [RiskLevel.MEDIUM]: 'text-yellow-400 bg-yellow-500/20',
    [RiskLevel.LOW]: 'text-green-400 bg-green-500/20',
  };

  const trendIcons = {
    INCREASING: '📈',
    DECREASING: '📉',
    STABLE: '➡️'
  };

  return (
    <div className="fixed inset-0 bg-black/50 backdrop-blur-sm z-[10000] flex items-center justify-center p-4">
      <div className="bg-slate-800 border border-cyan-500/30 rounded-lg max-w-2xl w-full max-h-[90vh] overflow-y-auto">
        {/* Header */}
        <div className="flex items-center justify-between p-6 border-b border-gray-700">
          <div>
            <h2 className="text-xl font-bold text-cyan-400">{hotspot.name}</h2>
            <p className="text-gray-400 text-sm">
              {hotspot.location.city}, {hotspot.location.state}
            </p>
          </div>
          <button
            onClick={onClose}
            className="text-gray-400 hover:text-cyan-400 transition-colors"
          >
            <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
            </svg>
          </button>
        </div>

        {/* Content */}
        <div className="p-6 space-y-6">
          {/* Risk Level and Status */}
          <div className="grid grid-cols-2 gap-4">
            <div className="bg-slate-900/50 rounded-lg p-4">
              <h3 className="text-sm font-medium text-gray-400 mb-2">Risk Level</h3>
              <span className={`px-3 py-1 rounded-full text-sm font-medium ${riskColors[hotspot.riskLevel]}`}>
                {hotspot.riskLevel}
              </span>
            </div>
            <div className="bg-slate-900/50 rounded-lg p-4">
              <h3 className="text-sm font-medium text-gray-400 mb-2">Status</h3>
              <span className={`px-3 py-1 rounded-full text-sm font-medium ${
                hotspot.isActive ? 'text-red-400 bg-red-500/20' : 'text-gray-400 bg-gray-500/20'
              }`}>
                {hotspot.isActive ? 'Active' : 'Inactive'}
              </span>
            </div>
          </div>

          {/* Key Metrics */}
          <div className="grid grid-cols-3 gap-4">
            <div className="bg-slate-900/50 rounded-lg p-4 text-center">
              <div className="text-2xl font-bold text-cyan-400">{hotspot.incidentCount}</div>
              <div className="text-xs text-gray-400">Total Incidents</div>
            </div>
            <div className="bg-slate-900/50 rounded-lg p-4 text-center">
              <div className="text-2xl font-bold text-cyan-400">₹{(hotspot.totalAmount / 100000).toFixed(1)}L</div>
              <div className="text-xs text-gray-400">Total Amount</div>
            </div>
            <div className="bg-slate-900/50 rounded-lg p-4 text-center">
              <div className="text-2xl font-bold text-cyan-400">₹{(hotspot.averageAmount / 1000).toFixed(0)}K</div>
              <div className="text-xs text-gray-400">Avg Amount</div>
            </div>
          </div>

          {/* Fraud Types Distribution */}
          <div className="bg-slate-900/50 rounded-lg p-4">
            <h3 className="text-sm font-medium text-gray-400 mb-3">Fraud Types Distribution</h3>
            <div className="space-y-2">
              {Object.entries(hotspot.fraudTypes).map(([type, count]) => (
                <div key={type} className="flex items-center justify-between">
                  <span className="text-sm text-gray-300">{type}</span>
                  <div className="flex items-center space-x-2">
                    <div className="w-20 bg-gray-700 rounded-full h-2">
                      <div 
                        className="bg-cyan-500 h-2 rounded-full" 
                        style={{ width: `${(count / hotspot.incidentCount) * 100}%` }}
                      ></div>
                    </div>
                    <span className="text-sm text-cyan-400 w-8 text-right">{count}</span>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Trend and Timeline */}
          <div className="grid grid-cols-2 gap-4">
            <div className="bg-slate-900/50 rounded-lg p-4">
              <h3 className="text-sm font-medium text-gray-400 mb-2">Trend Direction</h3>
              <div className="flex items-center space-x-2">
                <span className="text-lg">{trendIcons[hotspot.trendDirection]}</span>
                <span className="text-sm text-gray-300">{hotspot.trendDirection}</span>
              </div>
            </div>
            <div className="bg-slate-900/50 rounded-lg p-4">
              <h3 className="text-sm font-medium text-gray-400 mb-2">Confidence</h3>
              <div className="flex items-center space-x-2">
                <div className="flex-1 bg-gray-700 rounded-full h-2">
                  <div 
                    className="bg-cyan-500 h-2 rounded-full" 
                    style={{ width: `${hotspot.confidence * 100}%` }}
                  ></div>
                </div>
                <span className="text-sm text-cyan-400">{(hotspot.confidence * 100).toFixed(0)}%</span>
              </div>
            </div>
          </div>

          {/* Additional Details */}
          <div className="bg-slate-900/50 rounded-lg p-4">
            <h3 className="text-sm font-medium text-gray-400 mb-3">Additional Information</h3>
            <div className="grid grid-cols-2 gap-4 text-sm">
              <div>
                <span className="text-gray-400">Radius:</span>
                <span className="text-gray-300 ml-2">{hotspot.radius.toFixed(1)} km</span>
              </div>
              <div>
                <span className="text-gray-400">Alerts Generated:</span>
                <span className="text-gray-300 ml-2">{hotspot.alertsGenerated}</span>
              </div>
              <div>
                <span className="text-gray-400">Last Incident:</span>
                <span className="text-gray-300 ml-2">{hotspot.lastIncidentDate.toLocaleDateString()}</span>
              </div>
              <div>
                <span className="text-gray-400">Dominant Type:</span>
                <span className="text-gray-300 ml-2">{hotspot.dominantFraudType}</span>
              </div>
            </div>
          </div>
        </div>

        {/* Footer */}
        <div className="flex justify-end space-x-3 p-6 border-t border-gray-700">
          <button
            onClick={onClose}
            className="px-4 py-2 text-gray-400 hover:text-gray-300 transition-colors"
          >
            Close
          </button>
          <button className="px-4 py-2 bg-cyan-600 hover:bg-cyan-700 text-white rounded-lg transition-colors">
            View Incidents
          </button>
        </div>
      </div>
    </div>
  );
};



// Markers with clustering component
const MarkersLayer: React.FC<{ incidents: FraudIncident[] }> = ({ incidents }) => {
  const map = useMap();

  useEffect(() => {
    let markerClusterGroup: any = null;

    const loadMarkers = async () => {
      if (typeof window === 'undefined') return;

      try {
        // Dynamically import leaflet.markercluster
        await import('leaflet.markercluster');
        
        // Create marker cluster group
        markerClusterGroup = (L as any).markerClusterGroup({
          chunkedLoading: true,
          maxClusterRadius: 50,
          iconCreateFunction: (cluster: any) => {
            const count = cluster.getChildCount();
            let className = 'marker-cluster marker-cluster-';
            
            if (count < 10) {
              className += 'small';
            } else if (count < 100) {
              className += 'medium';
            } else {
              className += 'large';
            }

            return L.divIcon({
              html: `<div><span>${count}</span></div>`,
              className: className,
              iconSize: [40, 40]
            });
          }
        });

        // Add markers to cluster group
        incidents.forEach(incident => {
          const marker = L.marker(
            [incident.location.latitude, incident.location.longitude],
            { icon: createCustomIcon(incident.type, incident.severity) }
          );

          // Create popup content
          const popupContent = `
            <div class="p-3 min-w-[250px]">
              <div class="flex items-center justify-between mb-2">
                <h3 class="font-semibold text-cyan-400">${incident.type} Fraud</h3>
                <span class="px-2 py-1 text-xs rounded-full ${
                  incident.severity === SeverityLevel.CRITICAL ? 'bg-red-500/20 text-red-400' :
                  incident.severity === SeverityLevel.HIGH ? 'bg-amber-500/20 text-amber-400' :
                  incident.severity === SeverityLevel.MEDIUM ? 'bg-yellow-500/20 text-yellow-400' :
                  'bg-green-500/20 text-green-400'
                }">
                  ${incident.severity}
                </span>
              </div>
              <div class="space-y-1 text-sm text-gray-300">
                <p><strong>Amount:</strong> ₹${incident.amount.toLocaleString()}</p>
                <p><strong>Location:</strong> ${incident.location.city}, ${incident.location.state}</p>
                <p><strong>Date:</strong> ${incident.timestamp.toLocaleDateString()}</p>
                <p><strong>Bank:</strong> ${incident.bankName || 'N/A'}</p>
                <p><strong>Status:</strong> ${incident.status}</p>
              </div>
              <div class="mt-2 pt-2 border-t border-gray-600">
                <p class="text-xs text-gray-400">${incident.description}</p>
              </div>
            </div>
          `;

          marker.bindPopup(popupContent);
          markerClusterGroup.addLayer(marker);
        });

        map.addLayer(markerClusterGroup);
      } catch (error) {
        console.warn('Failed to load markers:', error);
      }
    };

    loadMarkers();

    return () => {
      if (markerClusterGroup && map) {
        try {
          map.removeLayer(markerClusterGroup);
        } catch (error) {
          console.warn('Failed to remove marker cluster group:', error);
        }
      }
    };
  }, [map, incidents]);

  return null;
};

// Hotspots Layer Component
const HotspotsLayer: React.FC<{ 
  hotspots: Hotspot[]; 
  onHotspotClick: (hotspot: Hotspot) => void;
}> = ({ hotspots, onHotspotClick }) => {
  const map = useMap();

  useEffect(() => {
    const hotspotMarkers: L.Marker[] = [];

    hotspots.forEach(hotspot => {
      // Create custom hotspot icon based on risk level
      const riskColors = {
        [RiskLevel.CRITICAL]: '#ef4444',
        [RiskLevel.HIGH]: '#f59e0b',
        [RiskLevel.MEDIUM]: '#eab308',
        [RiskLevel.LOW]: '#22c55e',
      };

      const color = riskColors[hotspot.riskLevel];
      
      const hotspotIcon = L.divIcon({
        html: `
          <div class="hotspot-marker" style="
            width: 32px;
            height: 32px;
            background-color: ${color};
            border: 3px solid ${color}dd;
            border-radius: 50%;
            display: flex;
            align-items: center;
            justify-content: center;
            font-size: 14px;
            font-weight: bold;
            color: white;
            box-shadow: 0 0 20px ${color}66;
            animation: pulse-hotspot 3s infinite;
            cursor: pointer;
          ">
            🔥
          </div>
        `,
        className: 'custom-hotspot-icon',
        iconSize: [32, 32],
        iconAnchor: [16, 16],
        popupAnchor: [0, -16]
      });

      const marker = L.marker(
        [hotspot.location.latitude, hotspot.location.longitude],
        { icon: hotspotIcon }
      );

      // Add click handler
      marker.on('click', () => {
        onHotspotClick(hotspot);
      });

      // Add tooltip
      marker.bindTooltip(`
        <div class="text-center">
          <div class="font-semibold text-cyan-400">${hotspot.name}</div>
          <div class="text-xs text-gray-300">${hotspot.incidentCount} incidents</div>
          <div class="text-xs text-gray-300">${hotspot.riskLevel} risk</div>
        </div>
      `, {
        permanent: false,
        direction: 'top',
        offset: [0, -10]
      });

      hotspotMarkers.push(marker);
      marker.addTo(map);
    });

    return () => {
      hotspotMarkers.forEach(marker => {
        map.removeLayer(marker);
      });
    };
  }, [map, hotspots, onHotspotClick]);

  return null;
};

// Custom map controls component
const MapControls: React.FC = () => {
  const map = useMap();
  
  useEffect(() => {
    // Apply cybersecurity theme to map controls
    const mapContainer = map.getContainer();
    mapContainer.style.background = '#0f172a'; // slate-900
    mapContainer.style.width = '100%';
    mapContainer.style.height = '100%';
    
    // Wait for controls to be added to DOM
    const styleControls = () => {
      const zoomControls = mapContainer.querySelectorAll('.leaflet-control-zoom a');
      zoomControls.forEach((control) => {
        const element = control as HTMLElement;
        element.style.backgroundColor = '#1e293b'; // slate-800
        element.style.borderColor = '#06b6d4'; // cyan-500
        element.style.color = '#06b6d4';
        element.style.boxShadow = '0 0 10px rgba(6, 182, 212, 0.3)';
        element.style.fontWeight = 'bold';
        element.style.fontSize = '16px';
        
        // Remove existing event listeners to prevent duplicates
        element.removeEventListener('mouseenter', () => {});
        element.removeEventListener('mouseleave', () => {});
        
        // Add hover effects
        element.addEventListener('mouseenter', () => {
          element.style.backgroundColor = '#334155'; // slate-700
          element.style.boxShadow = '0 0 15px rgba(6, 182, 212, 0.5)';
          element.style.transform = 'scale(1.05)';
        });
        element.addEventListener('mouseleave', () => {
          element.style.backgroundColor = '#1e293b'; // slate-800
          element.style.boxShadow = '0 0 10px rgba(6, 182, 212, 0.3)';
          element.style.transform = 'scale(1)';
        });
      });
      
      // Style attribution control
      const attribution = mapContainer.querySelector('.leaflet-control-attribution');
      if (attribution) {
        const element = attribution as HTMLElement;
        element.style.backgroundColor = 'rgba(30, 41, 59, 0.9)';
        element.style.border = '1px solid rgba(6, 182, 212, 0.3)';
        element.style.borderRadius = '6px';
        element.style.color = '#94a3b8';
        element.style.fontSize = '10px';
        element.style.backdropFilter = 'blur(4px)';
      }
    };
    
    // Style controls immediately and after a delay to catch dynamically added ones
    styleControls();
    const timeoutId = setTimeout(styleControls, 100);
    
    // Configure map options for better experience
    map.options.zoomControl = true;
    map.options.scrollWheelZoom = true;
    map.options.doubleClickZoom = true;
    map.options.touchZoom = true;
    map.options.dragging = true;
    map.options.keyboard = true;
    map.options.boxZoom = false; // Disable box zoom for better mobile experience
    
    // Improve mobile touch handling
    if ('ontouchstart' in window) {
      // map.options.tap = true; // Not available in MapOptions type
      // map.options.tapTolerance = 15; // Not available in MapOptions type
    }
    
    return () => {
      clearTimeout(timeoutId);
    };
    
  }, [map]);
  
  return null;
};

// Enhanced GeoJSON styling for India boundaries
const geoJSONStyle = {
  fillColor: 'rgba(6, 182, 212, 0.15)', // cyan with better visibility
  weight: 3,
  opacity: 1,
  color: '#06b6d4', // cyan-500
  dashArray: '',
  fillOpacity: 0.15,
  strokeWidth: 3,
  strokeColor: '#0891b2', // cyan-600
  strokeOpacity: 0.8
};

// Enhanced GeoJSON style with hover effects
const onEachFeature = (feature: any, layer: L.Layer) => {
  layer.on({
    mouseover: (e) => {
      const layer = e.target;
      layer.setStyle({
        weight: 3,
        color: '#0891b2', // cyan-600
        fillOpacity: 0.2,
        fillColor: 'rgba(8, 145, 178, 0.2)'
      });
    },
    mouseout: (e) => {
      const layer = e.target;
      layer.setStyle(geoJSONStyle);
    }
  });
};

const LegalJurisdictionMapComponent: React.FC<LegalJurisdictionMapProps> = ({ 
  className = '', 
  height = '600px',
  showHeatmap = true,
  showMarkers = true,
  showHotspots = true,
  showPythonHotspots = true, // Default to true for ML hotspots
  showScatteredHotspots = true, // Default to true for scattered points
  showBanks = false,
  showPoliceStations = false,
  showATMs = false,
  incidents,
  hotspots,
  tileProvider = 'cartodb-dark', // Primary dark theme provider
  enableTileFallback = true,
  mapboxAccessToken,
  showTileProviderControl = false,
  heatmapConfig,
  showHeatmapControls = false,
  onHeatmapError,
  // Layer control props
  showLayerControls = false,
  layerControlPosition = 'top-right',
  layerControlCollapsible = true,
  layerControlDefaultCollapsed = false,
  onLayerStateChange,
  // GPS location props
  showUserLocation = false,
  enableLocationControl = false,
  locationControlPosition = 'top-left',
  showLocationAccuracy = true,
  followUserLocation = false,
  onLocationFound,
  onLocationError
}) => {
  const [isClient, setIsClient] = useState(false);
  const [mapIncidents, setMapIncidents] = useState<FraudIncident[]>([]);
  const [mapHotspots, setMapHotspots] = useState<Hotspot[]>([]);
  const [selectedHotspot, setSelectedHotspot] = useState<Hotspot | null>(null);
  const [selectedPythonHotspot, setSelectedPythonHotspot] = useState<SimpleHotspot | null>(null);
  const [isModalOpen, setIsModalOpen] = useState(false);
  
  // POI modal state
  const [selectedPOI, setSelectedPOI] = useState<POIItem | null>(null);
  const [isPOIModalOpen, setIsPOIModalOpen] = useState(false);
  const [currentTileProvider, setCurrentTileProvider] = useState<TileProviderName>(tileProvider);
  const [tileError, setTileError] = useState<string | null>(null);
  
  // Heatmap state
  const [heatmapEnabled, setHeatmapEnabled] = useState(showHeatmap);
  const [currentHeatmapConfig, setCurrentHeatmapConfig] = useState<HeatmapConfig>({
    ...CYBERSECURITY_HEATMAP_CONFIG,
    ...heatmapConfig
  });
  const [heatmapError, setHeatmapError] = useState<Error | null>(null);
  
  // Layer control state
  const [layerState, setLayerState] = useState<LayerControlState>({
    heatmap: showHeatmap,
    fraudMarkers: showMarkers,
    hotspots: showHotspots,
    pythonHotspots: showPythonHotspots,
    scatteredHotspots: true, // Enable scattered hotspots by default
    banks: showBanks,
    policeStations: showPoliceStations,
    atms: showATMs,
    userLocation: showUserLocation
  });
  
  // GPS location state
  const [userLocationEnabled, setUserLocationEnabled] = useState(showUserLocation);
  const [userPosition, setUserPosition] = useState<{ latitude: number; longitude: number; accuracy: number } | null>(null);
  
  // Use tile provider hook for advanced control
  const {
    currentProvider: hookCurrentProvider,
    failedProviders,
    switchProvider,
    resetFailedProviders
  } = useTileProvider({
    initialProvider: tileProvider,
    autoFallback: enableTileFallback,
    onProviderChange: (provider) => {
      setCurrentTileProvider(provider);
      setTileError(null);
    },
    onError: (error, provider) => {
      setTileError(error);
    }
  });
  
  // Use Python hotspots hook
  const { 
    hotspots: pythonHotspots, 
    loading: pythonLoading, 
    error: pythonError,
    useFallback: pythonFallback 
  } = usePythonHotspots(30000); // Refresh every 30 seconds
  
  useEffect(() => {
    setIsClient(true);
    
    // Load incidents from API or use provided data
    if (!incidents) {
      const fetchIncidents = async () => {
        try {
          const response = await fetch('/api/hotspots/map-data');
          if (response.ok) {
            const result = await response.json();
            if (result.success) {
              const data = result.data;
              // Convert timestamp strings back to Date objects
              const incidentsWithDates = data.incidents.map((incident: any) => ({
                ...incident,
                timestamp: new Date(incident.timestamp)
              }));
              setMapIncidents(incidentsWithDates);
            } else {
              console.error('API returned error:', result.message);
              // Fallback to mock data
              await loadMockIncidents();
            }
          } else {
            console.error('Failed to fetch incidents');
            // Fallback to mock data
            await loadMockIncidents();
          }
        } catch (error) {
          console.error('Error fetching incidents:', error);
          // Fallback to mock data
          await loadMockIncidents();
        }
      };

      const loadMockIncidents = async () => {
        try {
          // Import mock data as fallback
          const { mockFraudIncidents } = await import('../../../data/mockFraudIncidents');
          setMapIncidents(mockFraudIncidents.slice(0, 50)); // Use first 50 incidents for performance
        } catch (error) {
          console.error('Failed to load mock incidents:', error);
        }
      };

      fetchIncidents();
    } else {
      setMapIncidents(incidents);
    }

    // Load hotspots from API or use provided data
    if (!hotspots) {
      const fetchHotspots = async () => {
        try {
          const response = await fetch('/api/hotspots/details');
          if (response.ok) {
            const result = await response.json();
            if (result.success) {
              const data = result.data;
              // Convert date strings back to Date objects
              const hotspotsWithDates = data.map((hotspot: any) => ({
                ...hotspot,
                lastIncidentDate: new Date(hotspot.lastIncidentDate)
              }));
              setMapHotspots(hotspotsWithDates);
            } else {
              console.error('API returned error:', result.message);
            }
          } else {
            console.error('Failed to fetch hotspots');
          }
        } catch (error) {
          console.error('Error fetching hotspots:', error);
        }
      };
      fetchHotspots();
    } else {
      setMapHotspots(hotspots);
    }
  }, [incidents, hotspots]);

  // Layer control handlers
  const handleLayerToggle = (layer: keyof LayerControlState, enabled: boolean) => {
    const newLayerState = { ...layerState, [layer]: enabled };
    setLayerState(newLayerState);
    
    // Persist layer state to session storage
    if (typeof window !== 'undefined') {
      sessionStorage.setItem('fraudMapLayerState', JSON.stringify(newLayerState));
    }
    
    // Notify parent component of layer state change
    if (onLayerStateChange) {
      onLayerStateChange(newLayerState);
    }
  };

  // Load layer state from session storage on mount
  useEffect(() => {
    if (typeof window !== 'undefined') {
      const savedLayerState = sessionStorage.getItem('fraudMapLayerState');
      if (savedLayerState) {
        try {
          const parsedState = JSON.parse(savedLayerState);
          setLayerState(parsedState);
        } catch (error) {
          console.warn('Failed to parse saved layer state:', error);
        }
      }
    }
  }, []);

  // Update layer state when props change
  useEffect(() => {
    setLayerState(prevState => ({
      ...prevState,
      heatmap: showHeatmap,
      fraudMarkers: showMarkers,
      hotspots: showHotspots,
      pythonHotspots: showPythonHotspots,
      scatteredHotspots: prevState.scatteredHotspots, // Keep current state
      banks: showBanks,
      policeStations: showPoliceStations,
      atms: showATMs,
      userLocation: showUserLocation
    }));
  }, [showHeatmap, showMarkers, showHotspots, showPythonHotspots, showBanks, showPoliceStations, showATMs, showUserLocation]);

  const handleHotspotClick = (hotspot: Hotspot) => {
    setSelectedHotspot(hotspot);
    setSelectedPythonHotspot(null);
    setIsModalOpen(true);
  };

  const handlePythonHotspotClick = (hotspot: SimpleHotspot) => {
    setSelectedPythonHotspot(hotspot);
    setSelectedHotspot(null);
    // For now, we'll show a simple alert. Later this could open a specialized modal
    alert(`ML-Predicted Hotspot: ${hotspot.name}\nRisk Score: ${(hotspot.risk * 100).toFixed(0)}%\nRisk Level: ${hotspot.riskLevel}`);
  };

  const handleCloseModal = () => {
    setIsModalOpen(false);
    setSelectedHotspot(null);
    setSelectedPythonHotspot(null);
  };

  // POI click handlers
  const handleBankClick = (bank: BankLocation) => {
    setSelectedPOI(bank);
    setIsPOIModalOpen(true);
  };

  const handlePoliceStationClick = (station: PoliceStation) => {
    setSelectedPOI(station);
    setIsPOIModalOpen(true);
  };

  const handleATMClick = (atm: ATMLocation) => {
    setSelectedPOI(atm);
    setIsPOIModalOpen(true);
  };

  const handleClosePOIModal = () => {
    setIsPOIModalOpen(false);
    setSelectedPOI(null);
  };

  // GPS location handlers
  const handleLocationToggle = (enabled: boolean) => {
    setUserLocationEnabled(enabled);
  };

  const handleLocationFound = (position: { latitude: number; longitude: number; accuracy: number }) => {
    setUserPosition(position);
    if (onLocationFound) {
      onLocationFound(position);
    }
  };

  const handleLocationError = (error: { code: number; message: string }) => {
    console.warn('Location error:', error);
    if (onLocationError) {
      onLocationError(error);
    }
  };

  const handleTileProviderChange = (provider: TileProviderName) => {
    setCurrentTileProvider(provider);
    setTileError(null);
    console.log(`Tile provider changed to: ${provider}`);
  };

  const handleTileError = (error: string, provider: TileProviderName) => {
    setTileError(error);
    console.error(`Tile provider ${provider} error:`, error);
  };
  
  if (!isClient) {
    return (
      <div 
        className={`bg-slate-900 border border-cyan-500/30 rounded-lg flex items-center justify-center ${className}`}
        style={{ height }}
      >
        <div className="text-cyan-400 text-lg">Loading map...</div>
      </div>
    );
  }
  
  // Parse responsive height with better mobile handling
  const getResponsiveHeight = () => {
    if (typeof window === 'undefined') return height;
    
    const screenWidth = window.innerWidth;
    const screenHeight = window.innerHeight;
    
    if (height.includes('sm:') || height.includes('lg:')) {
      // Handle responsive height strings like "500px sm:600px lg:700px"
      const heights = height.split(' ');
      if (screenWidth >= 1024 && heights.find(h => h.startsWith('lg:'))) {
        return heights.find(h => h.startsWith('lg:'))?.replace('lg:', '') || '700px';
      } else if (screenWidth >= 640 && heights.find(h => h.startsWith('sm:'))) {
        return heights.find(h => h.startsWith('sm:'))?.replace('sm:', '') || '600px';
      } else {
        // Mobile: use a reasonable height that fits the screen
        const baseHeight = heights[0] || '500px';
        const numericHeight = parseInt(baseHeight);
        const maxMobileHeight = Math.min(numericHeight, screenHeight * 0.6);
        return `${Math.max(400, maxMobileHeight)}px`;
      }
    }
    
    // For non-responsive height strings, ensure minimum mobile height
    if (screenWidth < 640) {
      const numericHeight = parseInt(height);
      if (!isNaN(numericHeight)) {
        const maxMobileHeight = Math.min(numericHeight, screenHeight * 0.6);
        return `${Math.max(400, maxMobileHeight)}px`;
      }
    }
    
    return height;
  };

  const actualHeight = getResponsiveHeight();

  return (
    <div className={`map-container-wrapper ${className}`} style={{ height: actualHeight, minHeight: '400px' }}>
      <MapContainer
        center={[23.5, 78.9629]} // Center of complete legal India including Kashmir
        zoom={typeof window !== 'undefined' && window.innerWidth < 768 ? 4 : 5}
        minZoom={4}
        maxZoom={12}
        bounds={[[6.4627, 68.1097], [37.6, 97.25]]} // Complete legal India bounds including Kashmir
        maxBounds={[[6.4627, 68.1097], [37.6, 97.25]]} // Complete legal territory as per GoI
        style={{ 
          height: '100%', 
          width: '100%',
          borderRadius: '0.75rem',
          border: '2px solid rgba(6, 182, 212, 0.3)',
          position: 'relative',
          zIndex: 1,
          background: 'linear-gradient(135deg, #0f172a 0%, #1e293b 100%)',
          boxShadow: '0 0 30px rgba(6, 182, 212, 0.2)'
        }}
        zoomControl={true}
        scrollWheelZoom={true}
        doubleClickZoom={true}
        touchZoom={true}
        dragging={true}
        keyboard={true}
        boxZoom={false}
        className="leaflet-container-cyber"
        whenReady={() => {
          // Additional map setup when ready
        }}
      >
        {/* Enhanced tile layer with optimized dark theme providers and performance monitoring
            Priority order: CartoDB Dark → CartoDB Dark Matter → Stamen Toner → Mapbox → OSM
            Optimized for cybersecurity dashboard with automatic fallback on failures */}
        <EnhancedTileLayer
          initialProvider={tileProvider}
          autoFallback={enableTileFallback}
          mapboxAccessToken={mapboxAccessToken}
          onProviderChange={handleTileProviderChange}
          onError={handleTileError}
          onPerformanceUpdate={(metrics) => {
            // Log performance metrics for debugging and optimization
            console.log(`Tile provider ${metrics.provider} performance:`, {
              successRate: `${metrics.successRate.toFixed(1)}%`,
              avgLoadTime: `${metrics.loadTime}ms`,
              totalRequests: metrics.totalRequests,
              errors: metrics.errorCount
            });
          }}
        />
        
        {/* Fallback TileLayer in case EnhancedTileLayer fails */}
        {tileError && (
          <TileLayer
            url="https://{s}.basemaps.cartocdn.com/dark_all/{z}/{x}/{y}{r}.png"
            attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors &copy; <a href="https://carto.com/attributions">CARTO</a>'
            maxZoom={18}
            subdomains="abcd"
          />
        )}
        
        {/* India boundaries */}
        <GeoJSON
          data={completeIndiaGeoJSON as any}
          style={geoJSONStyle}
          onEachFeature={onEachFeature}
        />
        
        {/* Map bounds controller */}
        <MapBoundsController />
        
        {/* Enhanced Heatmap layer */}
        <EnhancedHeatmapLayer 
          incidents={mapIncidents}
          config={currentHeatmapConfig}
          enabled={layerState.heatmap && mapIncidents.length > 0}
          theme="cybersecurity"
          onError={(error) => {
            setHeatmapError(error);
            if (onHeatmapError) {
              onHeatmapError(error);
            }
          }}
        />
        
        {/* Markers layer with clustering */}
        {layerState.fraudMarkers && mapIncidents.length > 0 && <MarkersLayer incidents={mapIncidents} />}
        
        {/* Hotspots layer */}
        {layerState.hotspots && mapHotspots.length > 0 && (
          <HotspotsLayer hotspots={mapHotspots} onHotspotClick={handleHotspotClick} />
        )}
        
        {/* Python ML Hotspots layer */}
        {layerState.pythonHotspots && (
          <PythonHotspotsLayer 
            onHotspotClick={handlePythonHotspotClick}
            refreshInterval={30000}
            showTooltips={true}
          />
        )}
        
        {/* Scattered Hotspots Points */}
        {layerState.scatteredHotspots && (
          <ScatteredHotspotsLayer 
            incidents={mapIncidents}
            onIncidentClick={(incident) => {
              // Handle incident click - could open a modal or show details
              console.log('Scattered hotspot clicked:', incident);
            }}
            showTooltips={true}
            enableClustering={false}
            pointSize="medium"
            showSeverityColors={true}
            animatePoints={true}
          />
        )}
        
        {/* Debug: Log incidents count */}
        {layerState.scatteredHotspots && mapIncidents.length === 0 && (
          <div style={{ position: 'absolute', top: '10px', left: '10px', background: 'rgba(0,0,0,0.8)', color: 'white', padding: '5px', zIndex: 10000 }}>
            No incidents loaded for scattered hotspots
          </div>
        )}
        
        {/* POI Layers */}
        {layerState.banks && (
          <BanksLayer 
            onBankClick={handleBankClick}
            showTooltips={true}
            enableClustering={true}
          />
        )}
        
        {layerState.policeStations && (
          <PoliceStationsLayer 
            onPoliceStationClick={handlePoliceStationClick}
            showTooltips={true}
            enableClustering={true}
          />
        )}
        
        {layerState.atms && (
          <ATMsLayer 
            onATMClick={handleATMClick}
            showTooltips={true}
            enableClustering={true}
            filterByStatus="all"
            filterByBank="all"
          />
        )}
        
        {/* User Location Layer */}
        {userLocationEnabled && (
          <UserLocationLayer
            enabled={userLocationEnabled}
            showAccuracyCircle={showLocationAccuracy}
            followUser={followUserLocation}
            onLocationFound={handleLocationFound}
            onLocationError={handleLocationError}
            watchPosition={followUserLocation}
            zoomToLocation={true}
            maxZoom={16}
          />
        )}
        
        {/* Custom controls and styling */}
        <MapControls />
      </MapContainer>
      
      {/* Location Control */}
      {enableLocationControl && (
        <LocationControl
          onLocationFound={handleLocationFound}
          onLocationError={handleLocationError}
          onToggleLocation={handleLocationToggle}
          position={locationControlPosition}
          showAccuracyToggle={true}
          showFollowToggle={true}
        />
      )}

      {/* Enhanced India Map overlay - Responsive */}
      <div className="absolute bottom-4 left-4 map-overlay-india p-4 max-w-[320px] z-[999] animate-in slide-in-from-bottom-2 duration-500">
        <div className="flex items-center justify-between mb-2">
          <h3 className="text-cyan-400 font-semibold text-sm">🇮🇳 Legal India Map</h3>
          <div className="w-2 h-2 bg-green-400 rounded-full animate-pulse"></div>
        </div>
        <p className="text-gray-300 text-xs mb-3">Official GoI map • Kashmir, Ladakh, Arunachal Pradesh included</p>
        <div className="grid grid-cols-2 gap-2 text-xs">
          <div className="bg-slate-700/50 px-2 py-1 rounded flex items-center justify-between">
            <span className="text-gray-400">Incidents</span>
            <span className="text-cyan-400 font-medium">{mapIncidents.length}</span>
          </div>
          {showHotspots && (
            <div className="bg-slate-700/50 px-2 py-1 rounded flex items-center justify-between">
              <span className="text-gray-400">Hotspots</span>
              <span className="text-orange-400 font-medium">{mapHotspots.length}</span>
            </div>
          )}
          {showPythonHotspots && (
            <div className={`bg-slate-700/50 px-2 py-1 rounded flex items-center justify-between ${pythonLoading ? 'animate-pulse' : ''}`}>
              <span className="text-gray-400">AI Pred</span>
              <span className="text-purple-400 font-medium">
                {pythonHotspots.length}
                {pythonError && <span className="text-red-400 ml-1">⚠️</span>}
              </span>
            </div>
          )}
          <div className="bg-slate-700/50 px-2 py-1 rounded flex items-center justify-between">
            <span className="text-gray-400">Legal Map</span>
            <span className="text-green-400 font-medium">🇮🇳 Complete</span>
          </div>
        </div>
        {/* Tile provider status */}
        <div className="mt-3 pt-2 border-t border-gray-700">
          <div className="flex items-center justify-between text-xs">
            <span className="text-gray-400">Map Style</span>
            <span className={`font-medium ${tileError ? 'text-amber-400' : 'text-green-400'}`}>
              {currentTileProvider.replace('-', ' ').replace('cartodb', 'CartoDB')}
              {tileError ? ' ⚠️' : ' ✓'}
            </span>
          </div>
          {tileError && (
            <div className="mt-1 text-xs text-amber-400 animate-pulse">
              🔄 Auto-switching to backup provider...
            </div>
          )}
        </div>
      </div>
      
      {/* Tile Provider Control - Optional */}
      {showTileProviderControl && (
        <TileProviderControl
          currentProvider={hookCurrentProvider}
          failedProviders={failedProviders}
          onProviderChange={switchProvider}
          onResetFailed={resetFailedProviders}
          className="absolute top-2 sm:top-4 right-2 sm:right-4 max-w-xs"
        />
      )}
      
      {/* Heatmap Controller - Optional */}
      {showHeatmapControls && (
        <HeatmapController
          config={currentHeatmapConfig}
          onConfigChange={setCurrentHeatmapConfig}
          enabled={heatmapEnabled}
          onToggle={setHeatmapEnabled}
          className={`absolute ${showTileProviderControl ? 'top-20 sm:top-24' : 'top-2 sm:top-4'} right-2 sm:right-4 max-w-xs`}
        />
      )}
      
      {/* Enhanced India Map legend - Responsive */}
      <div className="absolute bottom-2 sm:bottom-4 right-2 sm:right-4 india-map-legend p-3 sm:p-4 max-w-[200px] sm:max-w-xs">
        <h4 className="text-cyan-400 font-semibold text-xs mb-2">Legend</h4>
        <div className="space-y-1 sm:space-y-2">
          <div className="flex items-center space-x-2">
            <div className="w-2 sm:w-3 h-2 sm:h-3 border-2 border-cyan-500 bg-cyan-500/10 rounded"></div>
            <span className="text-gray-300 text-xs">Boundaries</span>
          </div>
          
          {showMarkers && (
            <>
              <div className="text-gray-400 text-xs font-medium mt-2 hidden sm:block">Fraud Markers:</div>
              <div className="grid grid-cols-2 gap-1 text-xs">
                <div className="flex items-center space-x-1">
                  <div className="w-2 sm:w-3 h-2 sm:h-3 bg-red-500 rounded-full"></div>
                  <span className="text-gray-300">Critical</span>
                </div>
                <div className="flex items-center space-x-1">
                  <div className="w-2 sm:w-3 h-2 sm:h-3 bg-amber-500 rounded-full"></div>
                  <span className="text-gray-300">High</span>
                </div>
                <div className="flex items-center space-x-1">
                  <div className="w-2 sm:w-3 h-2 sm:h-3 bg-yellow-500 rounded-full"></div>
                  <span className="text-gray-300">Medium</span>
                </div>
                <div className="flex items-center space-x-1">
                  <div className="w-2 sm:w-3 h-2 sm:h-3 bg-green-500 rounded-full"></div>
                  <span className="text-gray-300">Low</span>
                </div>
              </div>
              
              <div className="text-gray-400 text-xs font-medium mt-2 hidden sm:block">Fraud Types:</div>
              <div className="grid grid-cols-2 gap-1 text-xs hidden sm:grid">
                <div className="flex items-center space-x-1">
                  <span>🏧</span>
                  <span className="text-gray-300">ATM</span>
                </div>
                <div className="flex items-center space-x-1">
                  <span>📱</span>
                  <span className="text-gray-300">UPI</span>
                </div>
                <div className="flex items-center space-x-1">
                  <span>💳</span>
                  <span className="text-gray-300">Card</span>
                </div>
                <div className="flex items-center space-x-1">
                  <span>🌐</span>
                  <span className="text-gray-300">Banking</span>
                </div>
              </div>
            </>
          )}
          
          {heatmapEnabled && (
            <>
              <div className="text-gray-400 text-xs font-medium mt-2 hidden sm:block">Heatmap:</div>
              <div className="flex items-center space-x-1 hidden sm:flex">
                <div className="w-6 sm:w-8 h-2 bg-gradient-to-r from-green-500 via-yellow-500 via-amber-500 to-red-500 rounded"></div>
                <span className="text-gray-300 text-xs">Density</span>
              </div>
            </>
          )}

          {(showHotspots || showPythonHotspots) && (
            <>
              <div className="text-gray-400 text-xs font-medium mt-2 hidden sm:block">Hotspots:</div>
              <div className="grid grid-cols-2 gap-1 text-xs hidden sm:grid">
                <div className="flex items-center space-x-1">
                  <div className="w-2 sm:w-3 h-2 sm:h-3 bg-red-500 rounded-full"></div>
                  <span className="text-gray-300">Critical</span>
                </div>
                <div className="flex items-center space-x-1">
                  <div className="w-2 sm:w-3 h-2 sm:h-3 bg-amber-500 rounded-full"></div>
                  <span className="text-gray-300">High</span>
                </div>
                <div className="flex items-center space-x-1">
                  <div className="w-2 sm:w-3 h-2 sm:h-3 bg-yellow-500 rounded-full"></div>
                  <span className="text-gray-300">Medium</span>
                </div>
                <div className="flex items-center space-x-1">
                  <div className="w-2 sm:w-3 h-2 sm:h-3 bg-green-500 rounded-full"></div>
                  <span className="text-gray-300">Low</span>
                </div>
              </div>
              {showHotspots && (
                <div className="text-xs text-gray-400 mt-1 hidden sm:block">🔥 Historical data</div>
              )}
              {showPythonHotspots && (
                <div className="text-xs text-cyan-400 mt-1 hidden sm:block">
                  🤖 ML Predictions
                  {pythonFallback && <span className="text-amber-400"> (Offline)</span>}
                </div>
              )}
            </>
          )}
        </div>
      </div>

      {/* Enhanced Floating Map Controls */}
      {showLayerControls && (
        <FloatingMapControls
          layerState={layerState}
          onLayerToggle={handleLayerToggle}
          currentProvider={hookCurrentProvider}
          failedProviders={failedProviders}
          onProviderChange={switchProvider}
          position="top-right"
        />
      )}

      {/* Hotspot Details Modal */}
      <HotspotModal 
        hotspot={selectedHotspot}
        isOpen={isModalOpen}
        onClose={handleCloseModal}
      />

      {/* POI Details Modal */}
      <POIDetailsModal 
        poi={selectedPOI}
        isOpen={isPOIModalOpen}
        onClose={handleClosePOIModal}
      />
    </div>
  );
};

// Export with dynamic import to avoid SSR issues
export const FraudMap = dynamic(() => Promise.resolve(LegalJurisdictionMapComponent), {
  ssr: false,
  loading: () => (
    <div className="bg-slate-900 border border-cyan-500/30 rounded-lg flex items-center justify-center h-96">
      <div className="text-cyan-400 text-lg">Loading map...</div>
    </div>
  )
});

export default FraudMap;