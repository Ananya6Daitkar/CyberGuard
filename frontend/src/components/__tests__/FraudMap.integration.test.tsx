import React from 'react';
import { render, screen, fireEvent, waitFor, act } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import '@testing-library/jest-dom';
import { FraudIncident, Hotspot, FraudType, SeverityLevel, RiskLevel } from '../../../../types/fraud';

// Mock data for testing
const mockIncidents: FraudIncident[] = [
  {
    id: 'test-incident-1',
    type: FraudType.ATM,
    severity: SeverityLevel.HIGH,
    amount: 50000,
    currency: 'INR',
    timestamp: new Date('2024-01-15'),
    location: {
      latitude: 19.0760,
      longitude: 72.8777,
      city: 'Mumbai',
      state: 'Maharashtra',
      country: 'India',
      pincode: '400001'
    },
    description: 'ATM skimming fraud detected',
    bankName: 'HDFC Bank',
    accountNumber: '****1234',
    transactionId: 'TXN123456789',
    status: 'INVESTIGATING',
    createdAt: new Date('2024-01-15'),
    updatedAt: new Date('2024-01-15')
  }
];

const mockHotspots: Hotspot[] = [
  {
    id: 'test-hotspot-1',
    name: 'Commercial District - Mumbai',
    location: {
      latitude: 19.0760,
      longitude: 72.8777,
      city: 'Mumbai',
      state: 'Maharashtra',
      country: 'India',
      pincode: '400001'
    },
    riskLevel: RiskLevel.HIGH,
    incidentCount: 15,
    totalAmount: 750000,
    averageAmount: 50000,
    dominantFraudType: FraudType.ATM,
    fraudTypes: {
      [FraudType.ATM]: 8,
      [FraudType.UPI]: 4,
      [FraudType.CARD]: 2,
      [FraudType.NET_BANKING]: 1
    },
    timeRange: {
      startDate: new Date('2024-01-01'),
      endDate: new Date('2024-01-31')
    },
    radius: 3.5,
    confidence: 0.85,
    trendDirection: 'INCREASING',
    lastIncidentDate: new Date('2024-01-30'),
    alertsGenerated: 5,
    isActive: true,
    createdAt: new Date('2024-01-01'),
    updatedAt: new Date('2024-01-31')
  }
];

// Mock leaflet components with interaction simulation
const mockMapEvents = {
  markerClick: jest.fn(),
  hotspotClick: jest.fn(),
  mapZoom: jest.fn(),
  heatmapToggle: jest.fn()
};

// Mock react-leaflet with interaction capabilities
jest.mock('react-leaflet', () => ({
  MapContainer: ({ children, ...props }: any) => (
    <div 
      data-testid="map-container" 
      data-center={JSON.stringify(props.center)} 
      data-zoom={props.zoom}
      data-min-zoom={props.minZoom}
      data-max-zoom={props.maxZoom}
    >
      {children}
    </div>
  ),
  TileLayer: (props: any) => (
    <div 
      data-testid="tile-layer" 
      data-url={props.url}
      data-attribution={props.attribution}
    />
  ),
  GeoJSON: (props: any) => (
    <div 
      data-testid="geojson" 
      data-style={JSON.stringify(props.style)}
      onMouseEnter={() => {
        // Simulate GeoJSON hover
        if (props.onEachFeature) {
          const mockLayer = {
            on: jest.fn(),
            setStyle: jest.fn()
          };
          props.onEachFeature({}, mockLayer);
        }
      }}
    />
  ),
  useMap: () => ({
    getContainer: jest.fn(() => ({
      style: {},
      querySelectorAll: jest.fn(() => []),
      addEventListener: jest.fn(),
      removeEventListener: jest.fn()
    })),
    options: {},
    setMaxBounds: jest.fn(),
    fitBounds: jest.fn(),
    addLayer: jest.fn(),
    removeLayer: jest.fn(),
    on: jest.fn(),
    off: jest.fn(),
    getZoom: jest.fn(() => 5),
    setZoom: mockMapEvents.mapZoom,
    panTo: jest.fn(),
    getBounds: jest.fn(() => ({
      contains: jest.fn(() => true)
    }))
  })
}));

// Mock leaflet
jest.mock('leaflet', () => ({
  Icon: {
    Default: {
      prototype: {},
      mergeOptions: jest.fn(),
    },
  },
  latLngBounds: jest.fn(() => ({})),
  marker: jest.fn(() => ({
    on: jest.fn(),
    bindPopup: jest.fn(),
    bindTooltip: jest.fn(),
    addTo: jest.fn(),
    remove: jest.fn()
  })),
  divIcon: jest.fn((options) => ({ options }))
}));

// Mock dynamic imports
jest.mock('leaflet.markercluster', () => ({}));
jest.mock('leaflet.heat', () => ({}));

// Mock CSS imports
jest.mock('leaflet/dist/leaflet.css', () => ({}));
jest.mock('leaflet.markercluster/dist/MarkerCluster.css', () => ({}));
jest.mock('leaflet.markercluster/dist/MarkerCluster.Default.css', () => ({}));

// Mock data imports
jest.mock('@/data/indiaGeoJSON', () => ({
  indiaGeoJSON: {
    type: 'FeatureCollection',
    features: [
      {
        type: 'Feature',
        properties: { name: 'India' },
        geometry: {
          type: 'Polygon',
          coordinates: [[[68, 6], [97, 6], [97, 35], [68, 35], [68, 6]]]
        }
      }
    ]
  }
}));

// Mock API calls
global.fetch = jest.fn();

describe('FraudMap Integration Tests - Core Functionality', () => {
  let user: ReturnType<typeof userEvent.setup>;

  beforeEach(() => {
    user = userEvent.setup();
    jest.clearAllMocks();
    
    // Mock successful API responses
    (global.fetch as jest.Mock).mockImplementation((url: string) => {
      if (url.includes('/api/hotspots/map-data')) {
        return Promise.resolve({
          ok: true,
          json: () => Promise.resolve({
            success: true,
            data: { incidents: mockIncidents }
          })
        });
      }
      if (url.includes('/api/hotspots/details')) {
        return Promise.resolve({
          ok: true,
          json: () => Promise.resolve({
            success: true,
            data: mockHotspots
          })
        });
      }
      return Promise.resolve({
        ok: false,
        json: () => Promise.resolve({ success: false, message: 'Not found' })
      });
    });
  });

  afterEach(() => {
    jest.restoreAllMocks();
  });

  describe('Map Component Integration', () => {
    it('should render map with correct configuration', async () => {
      const FraudMapModule = await import('../FraudMap');
      const FraudMap = FraudMapModule.default;

      await act(async () => {
        render(<FraudMap incidents={mockIncidents} hotspots={mockHotspots} />);
      });

      await waitFor(() => {
        const mapContainer = screen.getByTestId('map-container');
        expect(mapContainer).toBeInTheDocument();
        
        // Verify map is centered on India
        const centerData = mapContainer.getAttribute('data-center');
        const center = JSON.parse(centerData || '[]');
        expect(center).toEqual([20.5937, 78.9629]);
        
        // Verify zoom levels
        expect(mapContainer.getAttribute('data-zoom')).toBe('5');
        expect(mapContainer.getAttribute('data-min-zoom')).toBe('4');
        expect(mapContainer.getAttribute('data-max-zoom')).toBe('12');
      });
    });

    it('should render tile layer with dark theme', async () => {
      const FraudMapModule = await import('../FraudMap');
      const FraudMap = FraudMapModule.default;

      await act(async () => {
        render(<FraudMap incidents={mockIncidents} hotspots={mockHotspots} />);
      });

      await waitFor(() => {
        const tileLayer = screen.getByTestId('tile-layer');
        expect(tileLayer).toBeInTheDocument();
        expect(tileLayer.getAttribute('data-url')).toBe(
          'https://{s}.basemaps.cartocdn.com/dark_all/{z}/{x}/{y}{r}.png'
        );
        expect(tileLayer.getAttribute('data-attribution')).toContain('OpenStreetMap');
      });
    });

    it('should render GeoJSON boundaries with correct styling', async () => {
      const FraudMapModule = await import('../FraudMap');
      const FraudMap = FraudMapModule.default;

      await act(async () => {
        render(<FraudMap incidents={mockIncidents} hotspots={mockHotspots} />);
      });

      await waitFor(() => {
        const geoJsonLayer = screen.getByTestId('geojson');
        expect(geoJsonLayer).toBeInTheDocument();
        
        const styleData = geoJsonLayer.getAttribute('data-style');
        const style = JSON.parse(styleData || '{}');
        expect(style.fillColor).toBe('rgba(6, 182, 212, 0.1)');
        expect(style.color).toBe('#06b6d4');
        expect(style.weight).toBe(2);
      });
    });
  });

  describe('Data Loading and Display', () => {
    it('should load and display incident data from API', async () => {
      const FraudMapModule = await import('../FraudMap');
      const FraudMap = FraudMapModule.default;

      await act(async () => {
        render(<FraudMap />);
      });

      await waitFor(() => {
        expect(global.fetch).toHaveBeenCalledWith('/api/hotspots/map-data');
        expect(screen.getByText('📊 1')).toBeInTheDocument(); // 1 incident loaded
      });
    });

    it('should load and display hotspot data from API', async () => {
      const FraudMapModule = await import('../FraudMap');
      const FraudMap = FraudMapModule.default;

      await act(async () => {
        render(<FraudMap />);
      });

      await waitFor(() => {
        expect(global.fetch).toHaveBeenCalledWith('/api/hotspots/details');
        expect(screen.getByText('🔥 1')).toBeInTheDocument(); // 1 hotspot loaded
      });
    });

    it('should use provided data instead of API when props are given', async () => {
      const FraudMapModule = await import('../FraudMap');
      const FraudMap = FraudMapModule.default;

      await act(async () => {
        render(<FraudMap incidents={mockIncidents} hotspots={mockHotspots} />);
      });

      await waitFor(() => {
        // Should not make API calls when data is provided
        expect(global.fetch).not.toHaveBeenCalled();
        expect(screen.getByText('📊 1')).toBeInTheDocument();
        expect(screen.getByText('🔥 1')).toBeInTheDocument();
      });
    });
  });

  describe('Layer Visibility Controls', () => {
    it('should show/hide layers based on props', async () => {
      const FraudMapModule = await import('../FraudMap');
      const FraudMap = FraudMapModule.default;

      const { rerender } = render(
        <FraudMap 
          incidents={mockIncidents} 
          hotspots={mockHotspots}
          showHeatmap={false}
          showMarkers={false}
          showHotspots={false}
        />
      );

      await waitFor(() => {
        // Should not show layer indicators when disabled
        expect(screen.queryByText('🌡️ Heatmap')).not.toBeInTheDocument();
        expect(screen.queryByText('📍 Markers')).not.toBeInTheDocument();
      });

      // Re-render with layers enabled
      await act(async () => {
        rerender(
          <FraudMap 
            incidents={mockIncidents} 
            hotspots={mockHotspots}
            showHeatmap={true}
            showMarkers={true}
            showHotspots={true}
          />
        );
      });

      await waitFor(() => {
        expect(screen.getByText('🌡️ Heatmap')).toBeInTheDocument();
        expect(screen.getByText('📍 Markers')).toBeInTheDocument();
      });
    });
  });

  describe('Map Information Display', () => {
    it('should display map overlay with correct information', async () => {
      const FraudMapModule = await import('../FraudMap');
      const FraudMap = FraudMapModule.default;

      await act(async () => {
        render(<FraudMap incidents={mockIncidents} hotspots={mockHotspots} />);
      });

      await waitFor(() => {
        expect(screen.getByText('Fraud Hotspots Map')).toBeInTheDocument();
        expect(screen.getByText('Interactive map showing fraud incidents across India')).toBeInTheDocument();
        expect(screen.getByText('📊 1')).toBeInTheDocument(); // incident count
        expect(screen.getByText('🔥 1')).toBeInTheDocument(); // hotspot count
      });
    });

    it('should display legend with fraud severity levels', async () => {
      const FraudMapModule = await import('../FraudMap');
      const FraudMap = FraudMapModule.default;

      await act(async () => {
        render(<FraudMap incidents={mockIncidents} hotspots={mockHotspots} />);
      });

      await waitFor(() => {
        expect(screen.getByText('Legend')).toBeInTheDocument();
        expect(screen.getAllByText('Critical')).toHaveLength(2); // In both markers and hotspots sections
        expect(screen.getAllByText('High')).toHaveLength(2);
        expect(screen.getAllByText('Medium')).toHaveLength(2);
        expect(screen.getAllByText('Low')).toHaveLength(2);
      });
    });

    it('should display fraud type indicators in legend', async () => {
      const FraudMapModule = await import('../FraudMap');
      const FraudMap = FraudMapModule.default;

      await act(async () => {
        render(<FraudMap incidents={mockIncidents} hotspots={mockHotspots} />);
      });

      await waitFor(() => {
        expect(screen.getByText('ATM')).toBeInTheDocument();
        expect(screen.getByText('UPI')).toBeInTheDocument();
        expect(screen.getByText('Card')).toBeInTheDocument();
        expect(screen.getByText('Banking')).toBeInTheDocument();
      });
    });
  });

  describe('Responsive Design Integration', () => {
    it('should handle different screen sizes', async () => {
      // Mock mobile screen size
      Object.defineProperty(window, 'innerWidth', {
        writable: true,
        configurable: true,
        value: 640,
      });

      const FraudMapModule = await import('../FraudMap');
      const FraudMap = FraudMapModule.default;

      await act(async () => {
        render(<FraudMap height="400px sm:500px lg:600px" />);
      });

      await waitFor(() => {
        expect(screen.getByTestId('map-container')).toBeInTheDocument();
      });

      // Reset to desktop
      Object.defineProperty(window, 'innerWidth', {
        writable: true,
        configurable: true,
        value: 1024,
      });
    });

    it('should apply custom className and height', async () => {
      const FraudMapModule = await import('../FraudMap');
      const FraudMap = FraudMapModule.default;

      const { container } = render(
        <FraudMap 
          className="custom-map-class" 
          height="800px"
          incidents={mockIncidents} 
          hotspots={mockHotspots} 
        />
      );

      await waitFor(() => {
        const mapWrapper = container.firstChild as HTMLElement;
        expect(mapWrapper).toHaveClass('custom-map-class');
        expect(mapWrapper.style.height).toBe('800px');
      });
    });
  });

  describe('Error Handling Integration', () => {
    it('should handle API errors gracefully', async () => {
      // Mock API failure
      (global.fetch as jest.Mock).mockImplementation(() => 
        Promise.resolve({
          ok: false,
          json: () => Promise.resolve({ success: false, message: 'Server error' })
        })
      );

      const consoleSpy = jest.spyOn(console, 'error').mockImplementation(() => {});

      const FraudMapModule = await import('../FraudMap');
      const FraudMap = FraudMapModule.default;

      await act(async () => {
        render(<FraudMap />);
      });

      await waitFor(() => {
        expect(screen.getByTestId('map-container')).toBeInTheDocument();
        // Should show 0 counts when API fails
        expect(screen.getByText('📊 0')).toBeInTheDocument();
        expect(screen.getByText('🔥 0')).toBeInTheDocument();
      });

      consoleSpy.mockRestore();
    });

    it('should handle network errors gracefully', async () => {
      // Mock network failure
      (global.fetch as jest.Mock).mockImplementation(() => 
        Promise.reject(new Error('Network error'))
      );

      const consoleSpy = jest.spyOn(console, 'error').mockImplementation(() => {});

      const FraudMapModule = await import('../FraudMap');
      const FraudMap = FraudMapModule.default;

      await act(async () => {
        render(<FraudMap />);
      });

      await waitFor(() => {
        expect(screen.getByTestId('map-container')).toBeInTheDocument();
      });

      consoleSpy.mockRestore();
    });

    it('should handle empty data arrays', async () => {
      const FraudMapModule = await import('../FraudMap');
      const FraudMap = FraudMapModule.default;

      await act(async () => {
        render(<FraudMap incidents={[]} hotspots={[]} />);
      });

      await waitFor(() => {
        expect(screen.getByTestId('map-container')).toBeInTheDocument();
        expect(screen.getByText('📊 0')).toBeInTheDocument();
        expect(screen.getByText('🔥 0')).toBeInTheDocument();
      });
    });
  });

  describe('GeoJSON Interaction', () => {
    it('should handle GeoJSON hover effects', async () => {
      const FraudMapModule = await import('../FraudMap');
      const FraudMap = FraudMapModule.default;

      await act(async () => {
        render(<FraudMap incidents={mockIncidents} hotspots={mockHotspots} />);
      });

      await waitFor(() => {
        const geoJsonLayer = screen.getByTestId('geojson');
        expect(geoJsonLayer).toBeInTheDocument();
      });

      // Simulate hover on GeoJSON
      const geoJsonLayer = screen.getByTestId('geojson');
      await act(async () => {
        fireEvent.mouseEnter(geoJsonLayer);
      });

      // Should not throw errors
      expect(geoJsonLayer).toBeInTheDocument();
    });
  });

  describe('Component Lifecycle', () => {
    it('should handle component unmounting cleanly', async () => {
      const FraudMapModule = await import('../FraudMap');
      const FraudMap = FraudMapModule.default;

      const { unmount } = render(
        <FraudMap incidents={mockIncidents} hotspots={mockHotspots} />
      );

      await waitFor(() => {
        expect(screen.getByTestId('map-container')).toBeInTheDocument();
      });

      await act(async () => {
        unmount();
      });

      // Should unmount without errors
      expect(screen.queryByTestId('map-container')).not.toBeInTheDocument();
    });

    it('should handle prop changes correctly', async () => {
      const FraudMapModule = await import('../FraudMap');
      const FraudMap = FraudMapModule.default;

      const { rerender } = render(
        <FraudMap incidents={mockIncidents} hotspots={mockHotspots} />
      );

      await waitFor(() => {
        expect(screen.getByText('📊 1')).toBeInTheDocument();
      });

      // Add more incidents
      const moreIncidents = [
        ...mockIncidents,
        {
          ...mockIncidents[0],
          id: 'test-incident-2',
          location: {
            ...mockIncidents[0].location,
            latitude: 28.6139,
            longitude: 77.2090,
            city: 'New Delhi',
            state: 'Delhi'
          }
        }
      ];

      await act(async () => {
        rerender(<FraudMap incidents={moreIncidents} hotspots={mockHotspots} />);
      });

      await waitFor(() => {
        expect(screen.getByText('📊 2')).toBeInTheDocument();
      });
    });
  });
});