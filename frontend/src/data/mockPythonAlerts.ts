/**
 * Mock data for Python backend alerts when the service is unavailable
 */

export interface MockPythonAlert {
  zone_id: number;
  human_readable_location: string;
  lat: number;
  lng: number;
  criticality_score: number;
  recent_complaints: number;
}

export const mockPythonAlerts: MockPythonAlert[] = [
  {
    zone_id: 1,
    human_readable_location: "Connaught Place, Delhi",
    lat: 28.6315,
    lng: 77.2167,
    criticality_score: 85,
    recent_complaints: 23
  },
  {
    zone_id: 2,
    human_readable_location: "Bandra West, Mumbai",
    lat: 19.0596,
    lng: 72.8295,
    criticality_score: 78,
    recent_complaints: 18
  },
  {
    zone_id: 3,
    human_readable_location: "Koramangala, Bangalore",
    lat: 12.9352,
    lng: 77.6245,
    criticality_score: 72,
    recent_complaints: 15
  },
  {
    zone_id: 4,
    human_readable_location: "Cyber City, Gurgaon",
    lat: 28.4595,
    lng: 77.0266,
    criticality_score: 68,
    recent_complaints: 12
  },
  {
    zone_id: 5,
    human_readable_location: "Salt Lake, Kolkata",
    lat: 22.5726,
    lng: 88.3639,
    criticality_score: 65,
    recent_complaints: 10
  },
  {
    zone_id: 6,
    human_readable_location: "Anna Nagar, Chennai",
    lat: 13.0827,
    lng: 80.2707,
    criticality_score: 62,
    recent_complaints: 9
  },
  {
    zone_id: 7,
    human_readable_location: "Hitech City, Hyderabad",
    lat: 17.4435,
    lng: 78.3772,
    criticality_score: 58,
    recent_complaints: 8
  },
  {
    zone_id: 8,
    human_readable_location: "Viman Nagar, Pune",
    lat: 18.5679,
    lng: 73.9143,
    criticality_score: 55,
    recent_complaints: 7
  }
];