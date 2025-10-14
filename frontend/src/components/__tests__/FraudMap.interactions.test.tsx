import React from 'react';
import { render, screen, fireEvent, waitFor, act } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import '@testing-library/jest-dom';
import { FraudIncident, Hotspot, FraudType, SeverityLevel, RiskLevel } from '../../../../types/fraud';

// Mock data for testing interactions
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

// Mock leaflet marker with click simulation
const mockMarker = {
  on: jest.fn(),
  bindPopup: jest.fn(),
  bindTooltip: jest.fn(),
  addTo: jest.fn(),
  remove: jest.fn(),
  setStyle: jest.fn(),
  getLatLng: jest.fn(() => ({ lat: 19.0760, lng: 72.8777 })),
  openPopup: jest.fn(),
  closePopup: jest.fn(),
  fire: jest.fn()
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
  })),
  setView: jest.fn(),
  invalidateSize: jest.fn()
};

// Mock react-leaflet with interaction support
jest.mock('react-leaflet', () => ({
  MapContainer: ({ children, ...props }: any) => (
    <div 
      data-testid="map-container" 
      data-center={JSON.stringify(props.center)} 
      data-zoom={props.zoom}
      onClick={() => {
        // Simulate map click
        const event = new CustomEvent('mapClick', { detail: props });
        document.dispatchEvent(event);
      }}
    >
      {children}
    </div>
  ),
  TileLayer: (props: any) => <div data-testid="tile-layer" data-url={props.url} />,
  GeoJSON: (props: any) => (
    <div 
      data-testid="geojson" 
      data-style={JSON.stringify(props.style)}
      onMouseOver={() => props.onEachFeature && props.onEachFeature({}, { on: jest.fn() })}
    />
  ),
  useMap: () => mockMap,
  Marker: ({ children, ...props }: any) => (
    <div 
      data-testid="marker" 
      data-position={JSON.stringify(props.position)}
      onClick={() => {
        // Simulate marker click
        const event = new CustomEvent('markerClick', { 
          detail: { position: props.position, ...props } 
        });
        document.dispatchEvent(event);
      }}
    >
      {children}
    </div>
  ),
  Popup: ({ children }: any) => <div data-testid="popup">{children}</div>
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

describe('FraudMap Interaction Tests', () => {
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
      markerClusterGroup: jest.fn(() => ({
        addLayer: jest.fn(),
        clearLayers: jest.fn(),
        addTo: jest.fn(),
        remove: jest.fn()
      })),
      heatLayer: jest.fn(() => ({
        addTo: jest.fn(),
        remove: jest.fn(),
        setLatLngs: jest.fn()
      }))
    };
  });

  afterEach(() => {
    jest.restoreAllMocks();
  });

  describe('Marker Click Events', () => {
    it('should handle marker click events for fraud incidents', async () => {
      const FraudMapModule = await import('../FraudMap');
      const FraudMap = FraudMapModule.default;

      await act(async () => {
        render(<FraudMap incidents={mockIncidents} hotspots={mockHotspots} />);
      });

      await waitFor(() => {
        expect(screen.getByTestId('map-container')).toBeInTheDocument();
      });

      // Verify that markers are set up with click handlers
      expect((global as any).L.marker).toHaveBeenCalled();
      expect(mockMarker.on).toHaveBeenCalledWith('click', expect.any(Function));
    });

    it('should create popup content for fraud incident markers', async () => {
      const FraudMapModule = await import('../FraudMap');
      const FraudMap = FraudMapModule.default;

      await act(async () => {
        render(<FraudMap incidents={mockIncidents} hotspots={mockHotspots} />);
      });

      await waitFor(() => {
        expect(mockMarker.bindPopup).toHaveBeenCalled();
        
        // Verify popup content includes incident details
        const popupCall = mockMarker.bindPopup.mock.calls[0];
        const popupContent = popupCall[0];
        
        expect(popupContent).toContain('ATM Fraud');
        expect(popupContent).toContain('₹50,000');
        expect(popupContent).toContain('Mumbai, Maharashtra');
        expect(popupContent).toContain('HDFC Bank');
        expect(popupContent).toContain('HIGH');
      });
    });

    it('should handle multiple marker clicks without conflicts', async () => {
      const multipleIncidents = [
        ...mockIncidents,
        {
          ...mockIncidents[0],
          id: 'test-incident-2',
          type: FraudType.UPI,
          severity: SeverityLevel.CRITICAL,
          location: {
            ...mockIncidents[0].location,
            latitude: 28.6139,
            longitude: 77.2090,
            city: 'New Delhi',
            state: 'Delhi'
          }
        }
      ];

      const FraudMapModule = await import('../FraudMap');
      const FraudMap = FraudMapModule.default;

      await act(async () => {
        render(<FraudMap incidents={multipleIncidents} hotspots={mockHotspots} />);
      });

      await waitFor(() => {
        // Should create multiple markers
        expect((global as any).L.marker).toHaveBeenCalledTimes(2);
        expect(mockMarker.bindPopup).toHaveBeenCalledTimes(2);
      });
    });
  });

  describe('Hotspot Modal Interactions', () => {
    it('should open hotspot modal when hotspot marker is clicked', async () => {
      const FraudMapModule = await import('../FraudMap');
      const FraudMap = FraudMapModule.default;

      await act(async () => {
        render(<FraudMap incidents={mockIncidents} hotspots={mockHotspots} />);
      });

      await waitFor(() => {
        expect(screen.getByTestId('map-container')).toBeInTheDocument();
      });

      // Verify hotspot marker is created with click handler
      expect((global as any).L.marker).toHaveBeenCalled();
      expect(mockMarker.on).toHaveBeenCalledWith('click', expect.any(Function));
    });

    it('should display hotspot details in modal', async () => {
      const FraudMapModule = await import('../FraudMap');
      const FraudMap = FraudMapModule.default;

      const { container } = render(
        <FraudMap incidents={mockIncidents} hotspots={mockHotspots} />
      );

      await waitFor(() => {
        expect(screen.getByTestId('map-container')).toBeInTheDocument();
      });

      // Simulate hotspot click by triggering the click handler
      const clickHandler = mockMarker.on.mock.calls.find(call => call[0] === 'click')?.[1];
      if (clickHandler) {
        await act(async () => {
          clickHandler();
        });

        await waitFor(() => {
          // Check if modal content appears
          expect(screen.getByText('Commercial District - Mumbai')).toBeInTheDocument();
          expect(screen.getByText('Mumbai, Maharashtra')).toBeInTheDocument();
          expect(screen.getByText('HIGH')).toBeInTheDocument();
          expect(screen.getByText('15')).toBeInTheDocument(); // incident count
          expect(screen.getByText('₹7.5L')).toBeInTheDocument(); // total amount
        });
      }
    });

    it('should close hotspot modal when close button is clicked', async () => {
      const FraudMapModule = await import('../FraudMap');
      const FraudMap = FraudMapModule.default;

      render(<FraudMap incidents={mockIncidents} hotspots={mockHotspots} />);

      await waitFor(() => {
        expect(screen.getByTestId('map-container')).toBeInTheDocument();
      });

      // Simulate hotspot click to open modal
      const clickHandler = mockMarker.on.mock.calls.find(call => call[0] === 'click')?.[1];
      if (clickHandler) {
        await act(async () => {
          clickHandler();
        });

        await waitFor(() => {
          expect(screen.getByText('Commercial District - Mumbai')).toBeInTheDocument();
        });

        // Click close button
        const closeButton = screen.getByRole('button', { name: /close/i });
        await act(async () => {
          await user.click(closeButton);
        });

        await waitFor(() => {
          expect(screen.queryByText('Commercial District - Mumbai')).not.toBeInTheDocument();
        });
      }
    });

    it('should display fraud types distribution in hotspot modal', async () => {
      const FraudMapModule = await import('../FraudMap');
      const FraudMap = FraudMapModule.default;

      render(<FraudMap incidents={mockIncidents} hotspots={mockHotspots} />);

      await waitFor(() => {
        expect(screen.getByTestId('map-container')).toBeInTheDocument();
      });

      // Simulate hotspot click
      const clickHandler = mockMarker.on.mock.calls.find(call => call[0] === 'click')?.[1];
      if (clickHandler) {
        await act(async () => {
          clickHandler();
        });

        await waitFor(() => {
          expect(screen.getByText('Fraud Types Distribution')).toBeInTheDocument();
          expect(screen.getByText('ATM')).toBeInTheDocument();
          expect(screen.getByText('UPI')).toBeInTheDocument();
          expect(screen.getByText('CARD')).toBeInTheDocument();
          expect(screen.getByText('NET_BANKING')).toBeInTheDocument();
        });
      }
    });
  });

  describe('Heatmap Functionality', () => {
    it('should initialize heatmap layer with incident data', async () => {
      const FraudMapModule = await import('../FraudMap');
      const FraudMap = FraudMapModule.default;

      await act(async () => {
        render(<FraudMap incidents={mockIncidents} hotspots={mockHotspots} showHeatmap={true} />);
      });

      await waitFor(() => {
        expect(screen.getByTestId('map-container')).toBeInTheDocument();
      });

      // Verify heatmap layer is created
      expect((global as any).L.heatLayer).toHaveBeenCalled();
      
      // Verify heatmap data includes incident coordinates and severity weights
      const heatmapCall = (global as any).L.heatLayer.mock.calls[0];
      const heatmapData = heatmapCall[0];
      
      expect(heatmapData).toHaveLength(1); // One incident
      expect(heatmapData[0]).toEqual([
        19.0760, // latitude
        72.8777, // longitude
        0.8      // HIGH severity weight
      ]);
    });

    it('should handle heatmap layer removal on component unmount', async () => {
      const FraudMapModule = await import('../FraudMap');
      const FraudMap = FraudMapModule.default;

      const { unmount } = render(
        <FraudMap incidents={mockIncidents} hotspots={mockHotspots} showHeatmap={true} />
      );

      await waitFor(() => {
        expect(screen.getByTestId('map-container')).toBeInTheDocument();
      });

      const heatmapLayer = (global as any).L.heatLayer.mock.results[0].value;

      await act(async () => {
        unmount();
      });

      // Verify cleanup is attempted (would normally call map.removeLayer)
      expect(mockMap.removeLayer).toHaveBeenCalled();
    });

    it('should update heatmap when incident data changes', async () => {
      const FraudMapModule = await import('../FraudMap');
      const FraudMap = FraudMapModule.default;

      const { rerender } = render(
        <FraudMap incidents={mockIncidents} hotspots={mockHotspots} showHeatmap={true} />
      );

      await waitFor(() => {
        expect((global as any).L.heatLayer).toHaveBeenCalledTimes(1);
      });

      // Add more incidents
      const moreIncidents = [
        ...mockIncidents,
        {
          ...mockIncidents[0],
          id: 'test-incident-2',
          severity: SeverityLevel.CRITICAL,
          location: {
            ...mockIncidents[0].location,
            latitude: 28.6139,
            longitude: 77.2090
          }
        }
      ];

      await act(async () => {
        rerender(
          <FraudMap incidents={moreIncidents} hotspots={mockHotspots} showHeatmap={true} />
        );
      });

      await waitFor(() => {
        // Should create new heatmap layer with updated data
        expect((global as any).L.heatLayer).toHaveBeenCalledTimes(2);
      });
    });
  });

  describe('Zoom Functionality', () => {
    it('should handle zoom events and update marker clustering', async () => {
      const FraudMapModule = await import('../FraudMap');
      const FraudMap = FraudMapModule.default;

      await act(async () => {
        render(<FraudMap incidents={mockIncidents} hotspots={mockHotspots} />);
      });

      await waitFor(() => {
        expect(screen.getByTestId('map-container')).toBeInTheDocument();
      });

      // Verify marker cluster group is created
      expect((global as any).L.markerClusterGroup).toHaveBeenCalled();
      
      // Verify cluster configuration
      const clusterCall = (global as any).L.markerClusterGroup.mock.calls[0];
      const clusterOptions = clusterCall[0];
      
      expect(clusterOptions.chunkedLoading).toBe(true);
      expect(clusterOptions.maxClusterRadius).toBe(50);
      expect(clusterOptions.iconCreateFunction).toBeDefined();
    });

    it('should create appropriate cluster icons based on marker count', async () => {
      const FraudMapModule = await import('../FraudMap');
      const FraudMap = FraudMapModule.default;

      await act(async () => {
        render(<FraudMap incidents={mockIncidents} hotspots={mockHotspots} />);
      });

      await waitFor(() => {
        expect((global as any).L.markerClusterGroup).toHaveBeenCalled();
      });

      const clusterOptions = (global as any).L.markerClusterGroup.mock.calls[0][0];
      const iconCreateFunction = clusterOptions.iconCreateFunction;

      // Test cluster icon creation for different sizes
      const smallCluster = { getChildCount: () => 5 };
      const mediumCluster = { getChildCount: () => 50 };
      const largeCluster = { getChildCount: () => 150 };

      const smallIcon = iconCreateFunction(smallCluster);
      const mediumIcon = iconCreateFunction(mediumCluster);
      const largeIcon = iconCreateFunction(largeCluster);

      expect(smallIcon.options.className).toContain('marker-cluster-small');
      expect(mediumIcon.options.className).toContain('marker-cluster-medium');
      expect(largeIcon.options.className).toContain('marker-cluster-large');
    });

    it('should maintain map bounds within India', async () => {
      const FraudMapModule = await import('../FraudMap');
      const FraudMap = FraudMapModule.default;

      await act(async () => {
        render(<FraudMap incidents={mockIncidents} hotspots={mockHotspots} />);
      });

      await waitFor(() => {
        expect(mockMap.setMaxBounds).toHaveBeenCalled();
        expect(mockMap.fitBounds).toHaveBeenCalled();
      });
    });
  });

  describe('Tooltip Interactions', () => {
    it('should show tooltips on hotspot hover', async () => {
      const FraudMapModule = await import('../FraudMap');
      const FraudMap = FraudMapModule.default;

      await act(async () => {
        render(<FraudMap incidents={mockIncidents} hotspots={mockHotspots} />);
      });

      await waitFor(() => {
        expect(screen.getByTestId('map-container')).toBeInTheDocument();
      });

      // Verify tooltip is bound to hotspot markers
      expect(mockMarker.bindTooltip).toHaveBeenCalled();
      
      const tooltipCall = mockMarker.bindTooltip.mock.calls[0];
      const tooltipContent = tooltipCall[0];
      
      expect(tooltipContent).toContain('Commercial District - Mumbai');
      expect(tooltipContent).toContain('15 incidents');
      expect(tooltipContent).toContain('HIGH risk');
    });

    it('should configure tooltip options correctly', async () => {
      const FraudMapModule = await import('../FraudMap');
      const FraudMap = FraudMapModule.default;

      await act(async () => {
        render(<FraudMap incidents={mockIncidents} hotspots={mockHotspots} />);
      });

      await waitFor(() => {
        expect(mockMarker.bindTooltip).toHaveBeenCalled();
      });

      const tooltipCall = mockMarker.bindTooltip.mock.calls[0];
      const tooltipOptions = tooltipCall[1];
      
      expect(tooltipOptions.permanent).toBe(false);
      expect(tooltipOptions.direction).toBe('top');
      expect(tooltipOptions.offset).toEqual([0, -10]);
    });
  });

  describe('Error Handling in Interactions', () => {
    it('should handle marker creation errors gracefully', async () => {
      // Mock marker creation failure
      (global as any).L.marker = jest.fn(() => {
        throw new Error('Marker creation failed');
      });

      const consoleSpy = jest.spyOn(console, 'warn').mockImplementation(() => {});

      const FraudMapModule = await import('../FraudMap');
      const FraudMap = FraudMapModule.default;

      await act(async () => {
        render(<FraudMap incidents={mockIncidents} hotspots={mockHotspots} />);
      });

      await waitFor(() => {
        expect(screen.getByTestId('map-container')).toBeInTheDocument();
      });

      consoleSpy.mockRestore();
    });

    it('should handle heatmap loading errors gracefully', async () => {
      // Mock heatmap creation failure
      (global as any).L.heatLayer = jest.fn(() => {
        throw new Error('Heatmap creation failed');
      });

      const consoleSpy = jest.spyOn(console, 'warn').mockImplementation(() => {});

      const FraudMapModule = await import('../FraudMap');
      const FraudMap = FraudMapModule.default;

      await act(async () => {
        render(<FraudMap incidents={mockIncidents} hotspots={mockHotspots} showHeatmap={true} />);
      });

      await waitFor(() => {
        expect(screen.getByTestId('map-container')).toBeInTheDocument();
      });

      consoleSpy.mockRestore();
    });
  });
});