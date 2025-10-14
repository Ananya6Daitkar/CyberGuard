'use client';

import React, { useState } from 'react';
import { MapContainer, TileLayer } from 'react-leaflet';
import { BanksLayer } from './BanksLayer';
import { PoliceStationsLayer } from './PoliceStationsLayer';
import { ATMsLayer } from './ATMsLayer';
import { BankLocation, PoliceStation, ATMLocation } from '@/types/poi';
import 'leaflet/dist/leaflet.css';

interface POILayersExampleProps {
  className?: string;
  height?: string;
}

/**
 * Example component showing how to integrate all POI layers
 * This demonstrates the usage of BanksLayer, PoliceStationsLayer, and ATMsLayer
 */
export const POILayersExample: React.FC<POILayersExampleProps> = ({
  className = '',
  height = '600px'
}) => {
  const [showBanks, setShowBanks] = useState(true);
  const [showPoliceStations, setShowPoliceStations] = useState(true);
  const [showATMs, setShowATMs] = useState(true);
  const [selectedPOI, setSelectedPOI] = useState<{
    type: 'bank' | 'police' | 'atm';
    data: BankLocation | PoliceStation | ATMLocation;
  } | null>(null);

  const handleBankClick = (bank: BankLocation) => {
    setSelectedPOI({ type: 'bank', data: bank });
    console.log('Bank clicked:', bank.name);
  };

  const handlePoliceStationClick = (station: PoliceStation) => {
    setSelectedPOI({ type: 'police', data: station });
    console.log('Police station clicked:', station.name);
  };

  const handleATMClick = (atm: ATMLocation) => {
    setSelectedPOI({ type: 'atm', data: atm });
    console.log('ATM clicked:', atm.bankName);
  };

  return (
    <div className={`poi-layers-example ${className}`}>
      {/* Layer Controls */}
      <div className="mb-4 p-4 bg-slate-800 border border-cyan-500/30 rounded-lg">
        <h3 className="text-lg font-semibold text-cyan-400 mb-3">POI Layer Controls</h3>
        <div className="flex flex-wrap gap-4">
          <label className="flex items-center space-x-2 text-gray-300">
            <input
              type="checkbox"
              checked={showBanks}
              onChange={(e) => setShowBanks(e.target.checked)}
              className="rounded border-gray-600 bg-slate-700 text-cyan-500 focus:ring-cyan-500"
            />
            <span>🏦 Banks</span>
          </label>
          
          <label className="flex items-center space-x-2 text-gray-300">
            <input
              type="checkbox"
              checked={showPoliceStations}
              onChange={(e) => setShowPoliceStations(e.target.checked)}
              className="rounded border-gray-600 bg-slate-700 text-red-500 focus:ring-red-500"
            />
            <span>🚔 Police Stations</span>
          </label>
          
          <label className="flex items-center space-x-2 text-gray-300">
            <input
              type="checkbox"
              checked={showATMs}
              onChange={(e) => setShowATMs(e.target.checked)}
              className="rounded border-gray-600 bg-slate-700 text-green-500 focus:ring-green-500"
            />
            <span>🏧 ATMs</span>
          </label>
        </div>
      </div>

      {/* Map Container */}
      <div 
        className="border border-cyan-500/30 rounded-lg overflow-hidden"
        style={{ height }}
      >
        <MapContainer
          center={[20.5937, 78.9629]} // Center of India
          zoom={5}
          style={{ height: '100%', width: '100%' }}
          maxBounds={[[6.4627, 68.1097], [35.5044, 97.3953]]}
        >
          <TileLayer
            url="https://{s}.basemaps.cartocdn.com/dark_all/{z}/{x}/{y}{r}.png"
            attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors &copy; <a href="https://carto.com/attributions">CARTO</a>'
            subdomains="abcd"
            maxZoom={19}
          />
          
          {/* POI Layers */}
          {showBanks && (
            <BanksLayer
              onBankClick={handleBankClick}
              showTooltips={true}
              enableClustering={true}
            />
          )}
          
          {showPoliceStations && (
            <PoliceStationsLayer
              onPoliceStationClick={handlePoliceStationClick}
              showTooltips={true}
              enableClustering={true}
            />
          )}
          
          {showATMs && (
            <ATMsLayer
              onATMClick={handleATMClick}
              showTooltips={true}
              enableClustering={true}
              filterByStatus="all"
              filterByBank="all"
            />
          )}
        </MapContainer>
      </div>

      {/* Selected POI Info */}
      {selectedPOI && (
        <div className="mt-4 p-4 bg-slate-800 border border-cyan-500/30 rounded-lg">
          <div className="flex items-center justify-between mb-2">
            <h3 className="text-lg font-semibold text-cyan-400">
              Selected {selectedPOI.type === 'bank' ? 'Bank' : 
                       selectedPOI.type === 'police' ? 'Police Station' : 'ATM'}
            </h3>
            <button
              onClick={() => setSelectedPOI(null)}
              className="text-gray-400 hover:text-gray-300"
            >
              ✕
            </button>
          </div>
          
          <div className="text-gray-300 text-sm">
            {selectedPOI.type === 'bank' && (
              <div>
                <p><strong>Name:</strong> {(selectedPOI.data as BankLocation).name}</p>
                <p><strong>Type:</strong> {(selectedPOI.data as BankLocation).bankType}</p>
                <p><strong>Phone:</strong> {(selectedPOI.data as BankLocation).contactInfo.phone}</p>
              </div>
            )}
            
            {selectedPOI.type === 'police' && (
              <div>
                <p><strong>Name:</strong> {(selectedPOI.data as PoliceStation).name}</p>
                <p><strong>Type:</strong> {(selectedPOI.data as PoliceStation).stationType}</p>
                <p><strong>Emergency:</strong> {(selectedPOI.data as PoliceStation).contactInfo.emergencyNumber}</p>
              </div>
            )}
            
            {selectedPOI.type === 'atm' && (
              <div>
                <p><strong>Bank:</strong> {(selectedPOI.data as ATMLocation).bankName}</p>
                <p><strong>Status:</strong> {(selectedPOI.data as ATMLocation).contactInfo.operationalStatus}</p>
                <p><strong>Type:</strong> {(selectedPOI.data as ATMLocation).atmType}</p>
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
};

export default POILayersExample;