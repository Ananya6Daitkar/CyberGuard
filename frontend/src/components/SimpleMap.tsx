'use client';

import { useEffect, useRef, useState } from 'react';
import { Hotspot as FullHotspot } from '../types/fraud';
import { LegalBoundary, JurisdictionType, JurisdictionLevel } from '../types/legal';

interface Hotspot {
  id: number;
  name: string;
  lat: number;
  lng: number;
  risk: string;
  incidents: number;
}

interface SimpleMapProps {
  hotspots: Hotspot[];
  onHotspotClick?: (hotspot: Hotspot, jurisdictionInfo?: any) => void;
  showLegalBoundaries?: boolean;
}

const SimpleMap: React.FC<SimpleMapProps> = ({ 
  hotspots, 
  onHotspotClick, 
  showLegalBoundaries = false 
}) => {
  const mapRef = useRef<HTMLDivElement>(null);
  const mapInstanceRef = useRef<any>(null);
  const [selectedHotspot, setSelectedHotspot] = useState<Hotspot | null>(null);

  useEffect(() => {
    if (typeof window === 'undefined' || !mapRef.current) return;

    // Dynamically import Leaflet to avoid SSR issues
    const initMap = async () => {
      const L = (await import('leaflet')).default;
      
      // Fix for default markers
      delete (L.Icon.Default.prototype as any)._getIconUrl;
      L.Icon.Default.mergeOptions({
        iconRetinaUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-icon-2x.png',
        iconUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-icon.png',
        shadowUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-shadow.png',
      });

      // Create map
      const map = L.map(mapRef.current!, {
        center: [23.5, 78.9629], // Center of India
        zoom: 5,
        zoomControl: true,
        scrollWheelZoom: true
      });

      // Add tile layer
      L.tileLayer('https://{s}.basemaps.cartocdn.com/dark_all/{z}/{x}/{y}{r}.png', {
        attribution: '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors &copy; <a href="https://carto.com/attributions">CARTO</a>',
        subdomains: 'abcd',
        maxZoom: 19
      }).addTo(map);

      // Add India boundary (simplified)
      const indiaBoundary = [
        [37.6, 68.1], [37.6, 97.25], [6.4627, 97.25], [6.4627, 68.1], [37.6, 68.1]
      ];
      
      L.polygon(indiaBoundary as any, {
        color: '#06b6d4',
        weight: 2,
        opacity: 0.8,
        fillColor: 'rgba(6, 182, 212, 0.1)',
        fillOpacity: 0.1
      }).addTo(map);

      // Set map bounds to India
      map.setMaxBounds([[6.4627, 68.1097], [37.6, 97.25]]);
      map.setMinZoom(4);
      map.setMaxZoom(12);

      mapInstanceRef.current = map;

      // Add legal boundaries if enabled
      if (showLegalBoundaries) {
        // Add state boundaries (simplified for demo)
        const stateBoundaries = getStateBoundaries();
        stateBoundaries.forEach(boundary => {
          L.polygon(boundary.coordinates as any, {
            color: '#06b6d4',
            weight: 1,
            opacity: 0.6,
            fillColor: 'rgba(6, 182, 212, 0.05)',
            fillOpacity: 0.05
          }).addTo(map).bindPopup(`
            <div style="padding: 8px; min-width: 180px;">
              <h4 style="margin: 0 0 6px 0; color: #06b6d4; font-size: 13px; font-weight: bold;">
                ${boundary.name}
              </h4>
              <div style="font-size: 11px; color: #64748b;">
                <p style="margin: 2px 0;"><strong>Type:</strong> State Boundary</p>
                <p style="margin: 2px 0;"><strong>Jurisdiction:</strong> High Court</p>
              </div>
            </div>
          `);
        });
      }

      // Add interactive hotspot markers
      hotspots.forEach(hotspot => {
        const color = getMarkerColor(hotspot.risk);
        const jurisdictionInfo = getJurisdictionInfo(hotspot.lat, hotspot.lng);
        
        const marker = L.circleMarker([hotspot.lat, hotspot.lng], {
          radius: hotspot.risk === 'CRITICAL' ? 12 : hotspot.risk === 'HIGH' ? 10 : 8,
          fillColor: color,
          color: '#fff',
          weight: 2,
          opacity: 1,
          fillOpacity: 0.8,
          className: 'interactive-hotspot'
        }).addTo(map);

        // Enhanced popup with legal jurisdiction info and crime analytics
        const crimeAnalytics = generateQuickAnalytics(hotspot);
        const popupContent = `
          <div style="padding: 12px; min-width: 280px; font-family: system-ui;">
            <h3 style="margin: 0 0 12px 0; color: #06b6d4; font-size: 16px; font-weight: bold;">
              📍 ${hotspot.name}
            </h3>
            
            <div style="margin-bottom: 12px; padding: 8px; background: rgba(6, 182, 212, 0.1); border-radius: 6px;">
              <div style="font-size: 12px; color: #0891b2; font-weight: 600; margin-bottom: 6px;">
                ⚖️ Legal Jurisdiction
              </div>
              <div style="font-size: 11px; color: #64748b; line-height: 1.4;">
                <p style="margin: 2px 0;"><strong>State:</strong> ${jurisdictionInfo.state}</p>
                <p style="margin: 2px 0;"><strong>District:</strong> ${jurisdictionInfo.district}</p>
                <p style="margin: 2px 0;"><strong>Court:</strong> ${jurisdictionInfo.court}</p>
                <p style="margin: 2px 0;"><strong>Police:</strong> ${jurisdictionInfo.policeStation}</p>
              </div>
            </div>

            <div style="margin-bottom: 12px; padding: 8px; background: rgba(239, 68, 68, 0.1); border-radius: 6px;">
              <div style="font-size: 12px; color: #ef4444; font-weight: 600; margin-bottom: 6px;">
                🚨 Crime Analytics
              </div>
              <div style="font-size: 11px; color: #64748b; line-height: 1.4;">
                <p style="margin: 2px 0;"><strong>Risk Level:</strong> 
                  <span style="color: ${color}; font-weight: bold;">${hotspot.risk}</span>
                </p>
                <p style="margin: 2px 0;"><strong>Total Incidents:</strong> ${hotspot.incidents}</p>
                <p style="margin: 2px 0;"><strong>Dominant Type:</strong> ${crimeAnalytics.dominantType}</p>
                <p style="margin: 2px 0;"><strong>Trend:</strong> 
                  <span style="color: ${crimeAnalytics.trend === 'INCREASING' ? '#ef4444' : '#22c55e'};">
                    ${crimeAnalytics.trend === 'INCREASING' ? '↗️ Rising' : '↘️ Declining'}
                  </span>
                </p>
              </div>
            </div>
            
            <div style="font-size: 11px; color: #64748b; margin-bottom: 10px;">
              <p style="margin: 2px 0;"><strong>Coordinates:</strong> ${hotspot.lat.toFixed(4)}, ${hotspot.lng.toFixed(4)}</p>
              <p style="margin: 2px 0;"><strong>Density:</strong> ${crimeAnalytics.density}/km²</p>
            </div>
            
            <button 
              onclick="window.handleHotspotDetails && window.handleHotspotDetails(${hotspot.id})"
              style="
                margin-top: 8px; 
                padding: 8px 12px; 
                background: linear-gradient(135deg, #06b6d4, #0891b2); 
                color: white; 
                border: none; 
                border-radius: 6px; 
                font-size: 12px; 
                font-weight: 600;
                cursor: pointer;
                width: 100%;
                transition: all 0.2s ease;
              "
              onmouseover="this.style.transform='translateY(-1px)'; this.style.boxShadow='0 4px 12px rgba(6, 182, 212, 0.3)';"
              onmouseout="this.style.transform='translateY(0)'; this.style.boxShadow='none';"
            >
              📊 View Full Analytics & Legal Details
            </button>
          </div>
        `;

        marker.bindPopup(popupContent);

        // Add click handler for interactive features
        marker.on('click', () => {
          setSelectedHotspot(hotspot);
          if (onHotspotClick) {
            onHotspotClick(hotspot, jurisdictionInfo);
          }
        });

        // Add hover effects
        marker.on('mouseover', () => {
          marker.setStyle({
            radius: marker.options.radius! + 2,
            weight: 3
          });
        });

        marker.on('mouseout', () => {
          marker.setStyle({
            radius: hotspot.risk === 'CRITICAL' ? 12 : hotspot.risk === 'HIGH' ? 10 : 8,
            weight: 2
          });
        });
      });

      // Set up global handler for popup buttons
      (window as any).handleHotspotDetails = (hotspotId: number) => {
        const hotspot = hotspots.find(h => h.id === hotspotId);
        if (hotspot && onHotspotClick) {
          const jurisdictionInfo = getJurisdictionInfo(hotspot.lat, hotspot.lng);
          onHotspotClick(hotspot, jurisdictionInfo);
        }
      };
    };

    initMap();

    return () => {
      if (mapInstanceRef.current) {
        mapInstanceRef.current.remove();
        mapInstanceRef.current = null;
      }
    };
  }, [hotspots]);

  const getMarkerColor = (risk: string) => {
    switch (risk) {
      case 'CRITICAL': return '#ef4444'; // red
      case 'HIGH': return '#f59e0b';     // amber
      case 'MEDIUM': return '#eab308';   // yellow
      case 'LOW': return '#22c55e';      // green
      default: return '#64748b';         // gray
    }
  };

  // Get jurisdiction information based on coordinates
  const getJurisdictionInfo = (lat: number, lng: number) => {
    // Simplified jurisdiction mapping based on major Indian cities
    const jurisdictions: Record<string, any> = {
      'Mumbai': {
        state: 'Maharashtra',
        district: 'Mumbai City',
        court: 'Bombay High Court',
        policeStation: 'Mumbai Police'
      },
      'Delhi': {
        state: 'Delhi',
        district: 'New Delhi',
        court: 'Delhi High Court',
        policeStation: 'Delhi Police'
      },
      'Bangalore': {
        state: 'Karnataka',
        district: 'Bangalore Urban',
        court: 'Karnataka High Court',
        policeStation: 'Bangalore City Police'
      },
      'Chennai': {
        state: 'Tamil Nadu',
        district: 'Chennai',
        court: 'Madras High Court',
        policeStation: 'Chennai City Police'
      },
      'Hyderabad': {
        state: 'Telangana',
        district: 'Hyderabad',
        court: 'Telangana High Court',
        policeStation: 'Hyderabad City Police'
      },
      'Pune': {
        state: 'Maharashtra',
        district: 'Pune',
        court: 'Bombay High Court',
        policeStation: 'Pune City Police'
      },
      'Kolkata': {
        state: 'West Bengal',
        district: 'Kolkata',
        court: 'Calcutta High Court',
        policeStation: 'Kolkata Police'
      },
      'Ahmedabad': {
        state: 'Gujarat',
        district: 'Ahmedabad',
        court: 'Gujarat High Court',
        policeStation: 'Ahmedabad City Police'
      },
      'Jammu': {
        state: 'Jammu & Kashmir',
        district: 'Jammu',
        court: 'J&K High Court',
        policeStation: 'J&K Police'
      },
      'Srinagar': {
        state: 'Jammu & Kashmir',
        district: 'Srinagar',
        court: 'J&K High Court',
        policeStation: 'J&K Police'
      },
      'Leh': {
        state: 'Ladakh',
        district: 'Leh',
        court: 'J&K High Court',
        policeStation: 'Ladakh Police'
      },
      'Shimla': {
        state: 'Himachal Pradesh',
        district: 'Shimla',
        court: 'Himachal Pradesh High Court',
        policeStation: 'HP Police'
      }
    };

    // Simple city detection based on coordinates
    if (lat >= 19.0 && lat <= 19.3 && lng >= 72.7 && lng <= 73.0) return jurisdictions['Mumbai'];
    if (lat >= 28.4 && lat <= 28.8 && lng >= 76.8 && lng <= 77.5) return jurisdictions['Delhi'];
    if (lat >= 12.8 && lat <= 13.2 && lng >= 77.4 && lng <= 77.8) return jurisdictions['Bangalore'];
    if (lat >= 12.9 && lat <= 13.2 && lng >= 80.1 && lng <= 80.4) return jurisdictions['Chennai'];
    if (lat >= 17.3 && lat <= 17.5 && lng >= 78.2 && lng <= 78.6) return jurisdictions['Hyderabad'];
    if (lat >= 18.4 && lat <= 18.7 && lng >= 73.7 && lng <= 74.0) return jurisdictions['Pune'];
    if (lat >= 22.4 && lat <= 22.7 && lng >= 88.2 && lng <= 88.5) return jurisdictions['Kolkata'];
    if (lat >= 22.9 && lat <= 23.2 && lng >= 72.4 && lng <= 72.7) return jurisdictions['Ahmedabad'];
    if (lat >= 32.6 && lat <= 32.8 && lng >= 74.7 && lng <= 74.9) return jurisdictions['Jammu'];
    if (lat >= 34.0 && lat <= 34.2 && lng >= 74.7 && lng <= 74.9) return jurisdictions['Srinagar'];
    if (lat >= 34.1 && lat <= 34.2 && lng >= 77.5 && lng <= 77.6) return jurisdictions['Leh'];
    if (lat >= 31.0 && lat <= 31.2 && lng >= 77.1 && lng <= 77.2) return jurisdictions['Shimla'];

    // Default jurisdiction for unmapped areas
    return {
      state: 'Unknown State',
      district: 'Unknown District',
      court: 'District Court',
      policeStation: 'Local Police Station'
    };
  };

  // Get simplified state boundaries for visualization
  const getStateBoundaries = () => {
    return [
      {
        name: 'Maharashtra',
        coordinates: [
          [21.0, 72.6], [21.0, 80.9], [15.6, 80.9], [15.6, 72.6], [21.0, 72.6]
        ]
      },
      {
        name: 'Karnataka',
        coordinates: [
          [18.4, 74.0], [18.4, 78.6], [11.6, 78.6], [11.6, 74.0], [18.4, 74.0]
        ]
      },
      {
        name: 'Tamil Nadu',
        coordinates: [
          [13.5, 76.2], [13.5, 80.3], [8.1, 80.3], [8.1, 76.2], [13.5, 76.2]
        ]
      },
      {
        name: 'West Bengal',
        coordinates: [
          [27.2, 85.8], [27.2, 89.9], [21.5, 89.9], [21.5, 85.8], [27.2, 85.8]
        ]
      },
      {
        name: 'Gujarat',
        coordinates: [
          [24.7, 68.2], [24.7, 74.5], [20.1, 74.5], [20.1, 68.2], [24.7, 68.2]
        ]
      }
    ];
  };

  // Generate quick analytics for popup display
  const generateQuickAnalytics = (hotspot: Hotspot) => {
    const fraudTypes = ['UPI Fraud', 'Card Fraud', 'Net Banking', 'ATM Fraud'];
    const dominantType = fraudTypes[Math.floor(Math.random() * fraudTypes.length)];
    const trend = Math.random() > 0.6 ? 'INCREASING' : 'DECREASING';
    const density = Math.floor(hotspot.incidents / 5) + Math.floor(Math.random() * 10);
    
    return {
      dominantType,
      trend,
      density
    };
  };

  return (
    <div className="relative">
      <style jsx>{`
        .interactive-hotspot {
          cursor: pointer;
          transition: all 0.2s ease;
        }
        .interactive-hotspot:hover {
          transform: scale(1.1);
        }
      `}</style>
      
      <div 
        ref={mapRef} 
        className="w-full h-[600px] rounded-lg border border-cyan-500/30"
        style={{ background: '#0f172a' }}
      />
      
      {/* Enhanced Legend */}
      <div className="absolute bottom-4 left-4 bg-slate-800/90 backdrop-blur-sm border border-cyan-500/30 rounded-lg p-3 z-[1000]">
        <h4 className="text-xs font-semibold text-cyan-400 mb-2">
          {showLegalBoundaries ? 'Legal Map Legend' : 'Risk Levels'}
        </h4>
        <div className="space-y-1">
          <div className="flex items-center space-x-2">
            <div className="w-3 h-3 bg-red-500 rounded-full"></div>
            <span className="text-xs text-gray-300">Critical Risk</span>
          </div>
          <div className="flex items-center space-x-2">
            <div className="w-3 h-3 bg-amber-500 rounded-full"></div>
            <span className="text-xs text-gray-300">High Risk</span>
          </div>
          <div className="flex items-center space-x-2">
            <div className="w-3 h-3 bg-yellow-500 rounded-full"></div>
            <span className="text-xs text-gray-300">Medium Risk</span>
          </div>
          <div className="flex items-center space-x-2">
            <div className="w-3 h-3 bg-green-500 rounded-full"></div>
            <span className="text-xs text-gray-300">Low Risk</span>
          </div>
          {showLegalBoundaries && (
            <>
              <div className="border-t border-cyan-500/30 my-2"></div>
              <div className="flex items-center space-x-2">
                <div className="w-3 h-1 bg-cyan-500 opacity-60"></div>
                <span className="text-xs text-gray-300">State Boundaries</span>
              </div>
            </>
          )}
        </div>
        
        {selectedHotspot && (
          <div className="mt-3 pt-2 border-t border-cyan-500/30">
            <div className="text-xs text-cyan-400 font-semibold mb-1">Selected:</div>
            <div className="text-xs text-gray-300">{selectedHotspot.name}</div>
            <div className="text-xs text-gray-400">Click for legal details</div>
          </div>
        )}
      </div>

      {/* Interactive Instructions */}
      <div className="absolute top-4 right-4 bg-slate-800/90 backdrop-blur-sm border border-cyan-500/30 rounded-lg p-3 z-[1000]">
        <h4 className="text-xs font-semibold text-cyan-400 mb-2">Interactive Features</h4>
        <div className="space-y-1 text-xs text-gray-300">
          <div>• Click hotspots for legal info</div>
          <div>• Hover for quick preview</div>
          {showLegalBoundaries && <div>• Click boundaries for jurisdiction</div>}
        </div>
      </div>
    </div>
  );
};

export default SimpleMap;