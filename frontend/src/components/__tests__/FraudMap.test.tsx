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
  },
  {
    id: 'test-incident-2',
    type: FraudType.UPI,
    severity: SeverityLevel.CRITICAL,
    amount: 75000,
    currency: 'INR',
    timestamp: new Date('2024-01-16'),
    location: {
      latitude: 28.6139,
      longitude: 77.2090,
      city: 'New Delhi',
      state: 'Delhi',
      country: 'India',
      pincode: '110001'
    },
    description: 'UPI fraud with stolen credentials',
    bankName: 'SBI',
    accountNumber: '****5678',
    transactionId: 'TXN987654321',
    status: 'REPORTED',
    createdAt: new Date('2024-01-16'),
    updatedAt: new Date('2024-01-16')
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

// Mock leaflet with more comprehensive functionality
const mockMarker = {
  on: jest.fn(),
  bindPopup: jest.fn(),
  bindTooltip: jest.fn(),
  addTo: jest.fn(),
  remove: jest.fn(),
  setStyle: jest.fn(),
  getLatLng: jest.fn(() => ({ lat: 19.0760, lng: 72.8777 }))
};

const mockMap = {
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
  setZoom: jest.fn(),
  panTo: jest.fn(),
  getBounds: jest.fn(() => ({
    contains: jest.fn(() => true)
  }))
};

const mockMarkerClusterGroup = {
  addLayer: jest.fn(),
  clearLayers: jest.fn(),
  addTo: jest.fn(),
  remove: jest.fn()
};

const mockHeatLayer = {
  addTo: jest.fn(),
  remove: jest.fn(),
  setLatLngs: jest.fn()
};

// Mock react-leaflet
jest.mock('react-leaflet', () => ({
  MapContainer: ({ children, ...props }: any) => (
    <div data-testid="map-container" data-center={JSON.stringify(props.center)} data-zoom={props.zoom}>
      {children}
    </div>
  ),
  TileLayer: (props: any) => <div data-testid="tile-layer" data-url={props.url} />,
  GeoJSON: (props: any) => <div data-testid="geojson" data-style={JSON.stringify(props.style)} />,
  useMap: () => mockMap,
  Marker: ({ children, ...props }: any) => (
    <div data-testid="marker" data-position={JSON.stringify(props.position)}>
      {children}
    </div>
  ),
  Popup: ({ children }: any) => <div data-testid="popup">{children}</div>
}));

// Mock leaflet with comprehensive functionality
jest.mock('leaflet', () => ({
  Icon: {
    Default: {
      prototype: {},
      mergeOptions: jest.fn(),
    },
  },
  latLngBounds: jest.fn(() => ({})),
  marker: jest.fn(() => mockMarker),
  divIcon: jest.fn((options) => ({ options })),
  L: {
    marker: jest.fn(() => mockMarker),
    divIcon: jest.fn((options) => ({ options }))
  }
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
    features: []
  }
}));

// Mock API calls
global.fetch = jest.fn();

// Mock window object for client-side detection
Object.defineProperty(window, 'innerWidth', {
  writable: true,
  configurable: true,
  value: 1024,
});

describe('FraudMap Integration Tests', () => {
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

    // Mock L global for leaflet extensions
    (global as any).L = {
      marker: jest.fn(() => mockMarker),
      divIcon: jest.fn((options) => ({ options })),
      markerClusterGroup: jest.fn(() => mockMarkerClusterGroup),
      heatLayer: jest.fn(() => mockHeatLayer)
    };
  });

  afterEach(() => {
    jest.restoreAllMocks();
  });

  describe('Map Initialization and Data Loading', () => {
    it('should render map container with correct initial props', async () => {
      const FraudMapModule = await import('../FraudMap');
      const FraudMap = FraudMapModule.default;

      await act(async () => {
        render(<FraudMap />);
      });

      await waitFor(() => {
        const mapContainer = screen.getByTestId('map-container');
        expect(mapContainer).toBeInTheDocument();
        
        const centerData = mapContainer.getAttribute('data-center');
        const center = JSON.parse(centerData || '[]');
        expect(center).toEqual([20.5937, 78.9629]); // Center of India
        
        expect(mapContainer.getAttribute('data-zoom')).toBe('5');
      });
    });

    it('should load incidents data from API on mount', async () => {
      const FraudMapModule = await import('../FraudMap');
      const FraudMap = FraudMapModule.default;

      await act(async () => {
        render(<FraudMap />);
      });

      await waitFor(() => {
        expect(global.fetch).toHaveBeenCalledWith('/api/hotspots/map-data');
      });
    });

    it('should load hotspots data from API on mount', async () => {
      const FraudMapModule = await import('../FraudMap');
      const FraudMap = FraudMapModule.default;

      await act(async () => {
        render(<FraudMap />);
      });

      await waitFor(() => {
        expect(global.fetch).toHaveBeenCalledWith('/api/hotspots/details');
      });
    });

    it('should use provided incidents and hotspots props when available', async () => {
      const FraudMapModule = await import('../FraudMap');
      const FraudMap = FraudMapModule.default;

      await act(async () => {
        render(<FraudMap incidents={mockIncidents} hotspots={mockHotspots} />);
      });

      // Should not make API calls when data is provided
      expect(global.fetch).not.toHaveBeenCalled();
    });
  });

  describe('Map Layers and Controls', () => {
    it('should render tile layer with correct URL', async () => {
      const FraudMapModule = await import('../FraudMap');
      const FraudMap = FraudMapModule.default;

      await act(async () => {
        render(<FraudMap />);
      });

      await waitFor(() => {
        const tileLayer = screen.getByTestId('tile-layer');
        expect(tileLayer).toBeInTheDocument();
        expect(tileLayer.getAttribute('data-url')).toBe(
          'https://{s}.basemaps.cartocdn.com/dark_all/{z}/{x}/{y}{r}.png'
        );
      });
    });

    it('should render GeoJSON layer for India boundaries', async () => {
      const FraudMapModule = await import('../FraudMap');
      const FraudMap = FraudMapModule.default;

      await act(async () => {
        render(<FraudMap />);
      });

      await waitFor(() => {
        const geoJsonLayer = screen.getByTestId('geojson');
        expect(geoJsonLayer).toBeInTheDocument();
        
        const styleData = geoJsonLayer.getAttribute('data-style');
        const style = JSON.parse(styleData || '{}');
        expect(style.fillColor).toBe('rgba(6, 182, 212, 0.1)');
        expect(style.color).toBe('#06b6d4');
      });
    });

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
        expect(screen.getByTestId('map-container')).toBeInTheDocument();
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
        expect(screen.getByTestId('map-container')).toBeInTheDocument();
      });
    });
  });

  describe('Map Overlay Information', () => {
    it('should display map overlay with incident and hotspot counts', async () => {
      const FraudMapModule = await import('../FraudMap');
      const FraudMap = FraudMapModule.default;

      await act(async () => {
        render(<FraudMap incidents={mockIncidents} hotspots={mockHotspots} />);
      });

      await waitFor(() => {
        expect(screen.getByText('Fraud Hotspots Map')).toBeInTheDocument();
        expect(screen.getByText('📊 2')).toBeInTheDocument(); // 2 incidents
        expect(screen.getByText('🔥 1')).toBeInTheDocument(); // 1 hotspot
      });
    });

    it('should display legend with proper fraud type indicators', async () => {
      const FraudMapModule = await import('../FraudMap');
      const FraudMap = FraudMapModule.default;

      await act(async () => {
        render(<FraudMap incidents={mockIncidents} hotspots={mockHotspots} />);
      });

      await waitFor(() => {
        expect(screen.getByText('Legend')).toBeInTheDocument();
        expect(screen.getByText('Critical')).toBeInTheDocument();
        expect(screen.getByText('High')).toBeInTheDocument();
        expect(screen.getByText('Medium')).toBeInTheDocument();
        expect(screen.getByText('Low')).toBeInTheDocument();
      });
    });
  });

  describe('Responsive Design', () => {
    it('should adapt to mobile screen sizes', async () => {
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
    });

    it('should handle different height configurations', async () => {
      const FraudMapModule = await import('../FraudMap');
      const FraudMap = FraudMapModule.default;

      const { rerender } = render(<FraudMap height="400px" />);

      await waitFor(() => {
        expect(screen.getByTestId('map-container')).toBeInTheDocument();
      });

      await act(async () => {
        rerender(<FraudMap height="600px" />);
      });

      await waitFor(() => {
        expect(screen.getByTestId('map-container')).toBeInTheDocument();
      });
    });
  });

  describe('Error Handling', () => {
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
  });

  describe('Loading States', () => {
    it('should show loading state before client-side hydration', async () => {
      // Mock SSR environment
      const originalWindow = global.window;
      delete (global as any).window;

      const FraudMapModule = await import('../FraudMap');
      const FraudMap = FraudMapModule.default;

      render(<FraudMap />);

      expect(screen.getByText('Loading map...')).toBeInTheDocument();

      // Restore window
      global.window = originalWindow;
    });

    it('should transition from loading to map after hydration', async () => {
      const FraudMapModule = await import('../FraudMap');
      const FraudMap = FraudMapModule.default;

      await act(async () => {
        render(<FraudMap />);
      });

      await waitFor(() => {
        expect(screen.queryByText('Loading map...')).not.toBeInTheDocument();
        expect(screen.getByTestId('map-container')).toBeInTheDocument();
      });
    });
  });

  describe('Component Props and Configuration', () => {
    it('should apply custom className', async () => {
      const FraudMapModule = await import('../FraudMap');
      const FraudMap = FraudMapModule.default;

      const { container } = render(<FraudMap className="custom-map-class" />);

      await waitFor(() => {
        const mapWrapper = container.firstChild as HTMLElement;
        expect(mapWrapper).toHaveClass('custom-map-class');
      });
    });

    it('should handle empty incidents and hotspots arrays', async () => {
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
});