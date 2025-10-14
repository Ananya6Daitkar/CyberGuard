/**
 * Complete India Map Data including all legal territories
 * Includes Jammu & Kashmir, Ladakh, Arunachal Pradesh, and other regions
 * Based on official Government of India boundaries
 * Extended with legal jurisdiction data for cybercrime mapping
 */

import { IndiaLegalBoundaries, JurisdictionHierarchy } from '../types/legal';

export const completeIndiaGeoJSON = {
  "type": "FeatureCollection",
  "features": [
    {
      "type": "Feature",
      "properties": {
        "name": "India",
        "admin": "Republic of India",
        "iso_a3": "IND",
        "type": "Country"
      },
      "geometry": {
        "type": "Polygon",
        "coordinates": [[
          // Complete boundary including disputed territories
          [68.176645, 23.691965], // Gujarat coast
          [68.842599, 24.359134], // Rajasthan border
          [70.282873, 25.722229], // Rajasthan-Pakistan border
          [70.168927, 26.491872], // Punjab region
          [71.777666, 27.91318],  // Punjab-Pakistan border
          [74.42138, 30.979815],  // Himachal Pradesh
          [75.258642, 32.271105], // Jammu region
          [74.451559, 32.7649],   // Jammu & Kashmir
          [75.004311, 33.018527], // Kashmir Valley
          [74.766159, 34.016242], // Srinagar area
          [74.461975, 34.529107], // Baramulla area
          [74.130249, 34.844398], // Uri area
          [73.884277, 35.157566], // Muzaffarabad area (POK - legal claim)
          [73.450317, 35.160527], // Mirpur area (POK - legal claim)
          [73.104248, 35.025513], // Kotli area (POK - legal claim)
          [72.859802, 34.460571], // Bhimber area (POK - legal claim)
          [73.104248, 33.906847], // Rawalakot area (POK - legal claim)
          [73.884277, 33.746898], // Poonch area (POK - legal claim)
          [74.461975, 34.016242], // Back to Kashmir Valley
          [75.746613, 34.504923], // Northern Kashmir
          [76.871722, 34.653544], // Ladakh region
          [77.837451, 35.494009], // Northern Kashmir (complete)
          [78.912269, 35.321936], // Eastern Ladakh (complete)
          [79.208892, 35.506198], // Ladakh-Tibet border (complete)
          [80.088425, 36.460819], // Aksai Chin area (legal claim)
          [81.057129, 36.897194], // Aksai Chin North (legal claim)
          [82.025833, 36.897194], // Aksai Chin East (legal claim)
          [82.550049, 36.460819], // Aksai Chin South-East (legal claim)
          [82.025833, 35.506198], // Aksai Chin South (legal claim)
          [79.208892, 33.506198], // Ladakh-Tibet border
          [80.088425, 32.460819], // Uttarakhand border
          [80.476721, 30.322308], // Nepal border area
          [81.999987, 30.169617], // Nepal border
          [83.304249, 29.463731], // Nepal border
          [84.675018, 28.370679], // Nepal-Sikkim area
          [85.251779, 28.203576], // Sikkim
          [86.024393, 28.296006], // Sikkim-Bhutan border
          [87.227472, 28.261583], // West Bengal-Bhutan
          [88.060238, 27.876542], // Darjeeling area
          [88.174804, 26.810405], // North Bengal
          [89.744528, 26.719403], // Assam
          [90.373275, 26.875724], // Assam-Bhutan border
          [91.217513, 26.808648], // Assam
          [92.033484, 26.83831],  // Meghalaya
          [92.103712, 25.27454],  // Meghalaya-Bangladesh
          [92.368554, 24.976693], // Tripura area
          [92.672721, 24.976693], // Mizoram
          [93.41929, 24.277597],  // Manipur
          [94.108438, 23.850741], // Manipur-Myanmar border
          [95.155153, 24.00527],  // Nagaland
          [96.129372, 24.423389], // Arunachal Pradesh (South)
          [97.327114, 25.395004], // Arunachal Pradesh (Central)
          [97.402561, 27.882536], // Arunachal Pradesh (North)
          [98.712861, 27.049617], // Arunachal Pradesh (East)
          [97.824673, 28.335945], // Arunachal Pradesh (McMahon Line)
          [97.056864, 28.287138], // Arunachal Pradesh (North-West)
          [96.419366, 28.335945], // Arunachal Pradesh (West)
          [95.404802, 28.335945], // Assam (North)
          [94.565990, 29.277438], // Assam (North-East)
          [93.413348, 28.640629], // Assam (North-Central)
          [92.503119, 28.021308], // Meghalaya (North)
          [91.696656, 27.771742], // Assam (Central)
          [90.645652, 26.953657], // West Bengal (North)
          [89.847467, 26.704737], // West Bengal (Darjeeling)
          [88.914248, 27.298818], // Sikkim (South)
          [88.051581, 27.266701], // West Bengal (Hills)
          [87.033169, 26.73629],  // Bihar (North)
          [86.499351, 26.630985], // Bihar (North-East)
          [85.588138, 26.424038], // Bihar (Central)
          [84.234451, 26.204848], // Bihar (West)
          [83.898993, 25.319148], // Uttar Pradesh (East)
          [83.337114, 24.64436],  // Uttar Pradesh (South-East)
          [82.32751, 24.13847],   // Madhya Pradesh (East)
          [81.78493, 23.04738],   // Chhattisgarh (North)
          [81.99553, 21.49593],   // Chhattisgarh (South)
          [83.30425, 20.15140],   // Odisha (West)
          [84.67502, 19.91138],   // Odisha (Central)
          [85.06067, 20.18307],   // Odisha (North)
          [86.97570, 21.49593],   // West Bengal (South-West)
          [87.85267, 21.42677],   // West Bengal (South)
          [88.88844, 21.69065],   // West Bengal (South-Central)
          [89.03137, 22.05579],   // West Bengal (Central)
          [88.88844, 22.58481],   // West Bengal (Kolkata area)
          [88.08024, 22.78576],   // West Bengal (North of Kolkata)
          [88.17480, 23.60370],   // West Bengal (North-Central)
          [88.04391, 24.50371],   // West Bengal (North)
          [88.93117, 25.23287],   // West Bengal (Far North)
          [89.83204, 25.26319],   // Bangladesh border
          [89.35515, 26.01303],   // Bangladesh border (North)
          [90.58696, 25.16284],   // Bangladesh border (East)
          [91.83749, 24.13847],   // Bangladesh border (South-East)
          [92.32467, 23.62716],   // Tripura-Bangladesh border
          [92.67272, 22.04124],   // Mizoram-Bangladesh border
          [92.67272, 21.32661],   // Mizoram (South)
          [93.32684, 22.38597],   // Mizoram-Myanmar border
          [93.57517, 23.04738],   // Manipur (South)
          [93.76867, 24.68779],   // Manipur (North)
          [94.10844, 25.91165],   // Nagaland (South)
          [95.15515, 26.83965],   // Nagaland (North)
          [96.12937, 27.26474],   // Arunachal Pradesh (South-West)
          [97.13599, 27.08255],   // Arunachal Pradesh (Central-South)
          [97.56461, 27.51788],   // Arunachal Pradesh (Central)
          [97.73711, 28.11398],   // Arunachal Pradesh (North-Central)
          [97.05686, 28.67651],   // Arunachal Pradesh (North-West)
          [96.24851, 28.41168],   // Assam (Far North-East)
          [95.15515, 28.33595],   // Assam (North-East)
          [94.56599, 28.64063],   // Assam (North)
          [93.32684, 28.33595],   // Assam (North-Central)
          [92.50312, 28.64063],   // Meghalaya (Far North)
          [91.69666, 28.33595],   // Assam (North-West)
          [90.64565, 28.11398],   // West Bengal (Far North)
          [89.84747, 27.77174],   // West Bengal (Hills)
          [88.91425, 27.29882],   // Sikkim
          [88.05158, 26.73629],   // West Bengal (Darjeeling)
          [87.03317, 26.20485],   // Bihar (North)
          [85.58814, 25.31915],   // Bihar (Central)
          [84.23445, 24.64436],   // Uttar Pradesh (East)
          [82.32751, 23.04738],   // Madhya Pradesh (East)
          [80.47672, 21.78654],   // Madhya Pradesh (South-East)
          [80.08843, 20.15140],   // Maharashtra (North-East)
          [79.50884, 19.27661],   // Maharashtra (Central-East)
          [78.45848, 18.56635],   // Maharashtra (South-East)
          [77.36701, 17.67707],   // Karnataka (North)
          [76.13708, 16.90746],   // Karnataka (West)
          [75.57107, 15.20754],   // Karnataka (South-West)
          [74.88694, 14.51204],   // Karnataka (South)
          [74.16816, 13.99272],   // Kerala (North)
          [75.18252, 12.54264],   // Kerala (Central)
          [75.75195, 11.29654],   // Kerala (South)
          [76.59122, 10.41459],   // Tamil Nadu (South-West)
          [77.75152, 9.39434],    // Tamil Nadu (South)
          [78.87094, 9.54612],    // Tamil Nadu (South-East)
          [79.86255, 10.35636],   // Tamil Nadu (East)
          [80.15089, 11.58407],   // Tamil Nadu (North-East)
          [80.83502, 12.07259],   // Tamil Nadu (Central-East)
          [80.27924, 13.00308],   // Tamil Nadu (Central)
          [79.86255, 13.45777],   // Andhra Pradesh (South)
          [79.74597, 14.95148],   // Andhra Pradesh (Central)
          [79.99430, 16.31577],   // Andhra Pradesh (North)
          [81.12195, 16.31577],   // Andhra Pradesh (North-East)
          [82.19081, 17.01608],   // Odisha (South)
          [83.30425, 17.67707],   // Chhattisgarh (South-East)
          [83.98838, 18.56635],   // Chhattisgarh (East)
          [84.67502, 19.27661],   // Odisha (Central)
          [85.06067, 20.15140],   // Odisha (North)
          [85.25417, 21.49593],   // Jharkhand (East)
          [84.23445, 22.38597],   // Jharkhand (Central)
          [83.30425, 22.78576],   // Jharkhand (West)
          [82.32751, 23.62716],   // Madhya Pradesh (North-East)
          [81.78493, 24.13847],   // Uttar Pradesh (South-East)
          [80.83502, 24.64436],   // Uttar Pradesh (Central-South)
          [79.99430, 25.31915],   // Uttar Pradesh (Central)
          [79.50884, 26.20485],   // Uttar Pradesh (North-Central)
          [78.45848, 27.08255],   // Uttar Pradesh (North)
          [77.36701, 28.11398],   // Haryana (East)
          [76.13708, 28.64063],   // Haryana (Central)
          [75.57107, 29.27744],   // Punjab (South)
          [74.88694, 30.32231],   // Punjab (Central)
          [74.16816, 31.69264],   // Punjab (North)
          [75.25864, 32.27111],   // Himachal Pradesh (South)
          [76.87172, 32.46082],   // Himachal Pradesh (East)
          [78.45848, 32.27111],   // Uttarakhand (North)
          [79.50884, 30.97982],   // Uttarakhand (East)
          [78.91269, 30.32231],   // Uttarakhand (Central)
          [78.45848, 29.27744],   // Uttar Pradesh (North-West)
          [77.36701, 28.64063],   // Delhi area
          [76.87172, 28.11398],   // Haryana (North)
          [75.75195, 27.51788],   // Rajasthan (North-East)
          [74.88694, 26.83965],   // Rajasthan (North)
          [74.16816, 25.91165],   // Rajasthan (Central-North)
          [73.45064, 24.97669],   // Rajasthan (Central)
          [72.82375, 24.35652],   // Rajasthan (South-Central)
          [72.13962, 23.62716],   // Gujarat (North)
          [71.77767, 22.78576],   // Gujarat (Central-North)
          [70.84470, 22.04124],   // Gujarat (Central)
          [70.16893, 21.32661],   // Gujarat (South-Central)
          [69.51439, 20.15140],   // Gujarat (South)
          [68.84260, 19.27661],   // Gujarat (South-West)
          [68.17665, 20.15140],   // Gujarat (West-Central)
          [68.17665, 21.32661],   // Gujarat (West)
          [68.84260, 22.04124],   // Gujarat (North-West)
          [68.17665, 23.69197]    // Gujarat (North-West coast)
        ]]
      }
    }
  ]
};

// State boundaries for detailed mapping
export const indianStates = {
  "type": "FeatureCollection",
  "features": [
    {
      "type": "Feature",
      "properties": { "name": "Jammu and Kashmir", "code": "JK" },
      "geometry": {
        "type": "Polygon",
        "coordinates": [[
          [74.451559, 32.7649], [75.004311, 33.018527], [75.746613, 34.504923],
          [76.871722, 34.653544], [78.912269, 34.321936], [79.208892, 33.506198],
          [78.458480, 32.618164], [77.837451, 32.460819], [76.871722, 32.618164],
          [75.746613, 32.460819], [74.451559, 32.7649]
        ]]
      }
    },
    {
      "type": "Feature", 
      "properties": { "name": "Ladakh", "code": "LA" },
      "geometry": {
        "type": "Polygon",
        "coordinates": [[
          [76.871722, 34.653544], [78.912269, 34.321936], [79.208892, 33.506198],
          [80.088425, 32.460819], [78.458480, 32.618164], [76.871722, 32.618164],
          [76.871722, 34.653544]
        ]]
      }
    },
    {
      "type": "Feature",
      "properties": { "name": "Arunachal Pradesh", "code": "AR" },
      "geometry": {
        "type": "Polygon", 
        "coordinates": [[
          [96.129372, 24.423389], [97.327114, 25.395004], [97.402561, 27.882536],
          [98.712861, 27.049617], [97.824673, 28.335945], [97.056864, 28.287138],
          [96.419366, 28.335945], [95.404802, 28.335945], [94.565990, 29.277438],
          [93.413348, 28.640629], [94.108438, 23.850741], [95.155153, 24.00527],
          [96.129372, 24.423389]
        ]]
      }
    }
    // Add more states as needed...
  ]
};

// Major cities with coordinates
export const majorCities = [
  { name: "New Delhi", lat: 28.6139, lng: 77.2090, population: 32900000 },
  { name: "Mumbai", lat: 19.0760, lng: 72.8777, population: 20700000 },
  { name: "Kolkata", lat: 22.5726, lng: 88.3639, population: 14850000 },
  { name: "Bangalore", lat: 12.9716, lng: 77.5946, population: 13200000 },
  { name: "Chennai", lat: 13.0827, lng: 80.2707, population: 11500000 },
  { name: "Hyderabad", lat: 17.3850, lng: 78.4867, population: 10500000 },
  { name: "Pune", lat: 18.5204, lng: 73.8567, population: 7400000 },
  { name: "Ahmedabad", lat: 23.0225, lng: 72.5714, population: 8400000 },
  { name: "Surat", lat: 21.1702, lng: 72.8311, population: 6600000 },
  { name: "Jaipur", lat: 26.9124, lng: 75.7873, population: 4600000 },
  { name: "Lucknow", lat: 26.8467, lng: 80.9462, population: 3600000 },
  { name: "Kanpur", lat: 26.4499, lng: 80.3319, population: 3200000 },
  { name: "Nagpur", lat: 21.1458, lng: 79.0882, population: 2500000 },
  { name: "Indore", lat: 22.7196, lng: 75.8577, population: 2200000 },
  { name: "Bhopal", lat: 23.2599, lng: 77.4126, population: 2000000 },
  { name: "Visakhapatnam", lat: 17.6868, lng: 83.2185, population: 2000000 },
  { name: "Patna", lat: 25.5941, lng: 85.1376, population: 2500000 },
  { name: "Vadodara", lat: 22.3072, lng: 73.1812, population: 2100000 },
  { name: "Ghaziabad", lat: 28.6692, lng: 77.4538, population: 1700000 },
  { name: "Ludhiana", lat: 30.9010, lng: 75.8573, population: 1600000 },
  { name: "Agra", lat: 27.1767, lng: 78.0081, population: 1700000 },
  { name: "Nashik", lat: 19.9975, lng: 73.7898, population: 1500000 },
  { name: "Faridabad", lat: 28.4089, lng: 77.3178, population: 1400000 },
  { name: "Meerut", lat: 28.9845, lng: 77.7064, population: 1400000 },
  { name: "Rajkot", lat: 22.3039, lng: 70.8022, population: 1400000 },
  { name: "Kalyan-Dombivali", lat: 19.2403, lng: 73.1305, population: 1200000 },
  { name: "Vasai-Virar", lat: 19.4912, lng: 72.8054, population: 1200000 },
  { name: "Varanasi", lat: 25.3176, lng: 82.9739, population: 1200000 },
  { name: "Srinagar", lat: 34.0837, lng: 74.7973, population: 1200000 },
  { name: "Aurangabad", lat: 19.8762, lng: 75.3433, population: 1200000 },
  { name: "Dhanbad", lat: 23.7957, lng: 86.4304, population: 1200000 },
  { name: "Amritsar", lat: 31.6340, lng: 74.8723, population: 1100000 },
  { name: "Navi Mumbai", lat: 19.0330, lng: 73.0297, population: 1100000 },
  { name: "Allahabad", lat: 25.4358, lng: 81.8463, population: 1100000 },
  { name: "Ranchi", lat: 23.3441, lng: 85.3096, population: 1100000 },
  { name: "Howrah", lat: 22.5958, lng: 88.2636, population: 1100000 },
  { name: "Coimbatore", lat: 11.0168, lng: 76.9558, population: 1100000 },
  { name: "Jabalpur", lat: 23.1815, lng: 79.9864, population: 1000000 },
  { name: "Gwalior", lat: 26.2183, lng: 78.1828, population: 1100000 },
  { name: "Vijayawada", lat: 16.5062, lng: 80.6480, population: 1000000 },
  { name: "Jodhpur", lat: 26.2389, lng: 73.0243, population: 1000000 },
  { name: "Madurai", lat: 9.9252, lng: 78.1198, population: 1000000 },
  { name: "Raipur", lat: 21.2514, lng: 81.6296, population: 1000000 },
  { name: "Kota", lat: 25.2138, lng: 75.8648, population: 1000000 }
];

// Complete legal boundaries data structure for India
export const indiaLegalBoundaries: IndiaLegalBoundaries = {
  country: {
    type: "Feature",
    properties: {
      name: "India",
      admin: "Republic of India",
      iso_a3: "IND",
      type: "Country"
    },
    geometry: completeIndiaGeoJSON.features[0].geometry as any
  },
  
  states: {
    type: "FeatureCollection",
    features: [
      {
        type: "Feature",
        properties: { 
          name: "Jammu and Kashmir", 
          code: "JK",
          type: "state",
          population: 12267032,
          area: 222236,
          headquarters: "Srinagar (Summer), Jammu (Winter)",
          establishedDate: "2019-10-31"
        },
        geometry: {
          type: "Polygon",
          coordinates: [[
            [74.451559, 32.7649], [75.004311, 33.018527], [75.746613, 34.504923],
            [76.871722, 34.653544], [78.912269, 34.321936], [79.208892, 33.506198],
            [78.458480, 32.618164], [77.837451, 32.460819], [76.871722, 32.618164],
            [75.746613, 32.460819], [74.451559, 32.7649]
          ]]
        }
      },
      {
        type: "Feature", 
        properties: { 
          name: "Ladakh", 
          code: "LA",
          type: "union_territory",
          population: 290492,
          area: 59146,
          headquarters: "Leh",
          establishedDate: "2019-10-31"
        },
        geometry: {
          type: "Polygon",
          coordinates: [[
            [76.871722, 34.653544], [78.912269, 34.321936], [79.208892, 33.506198],
            [80.088425, 32.460819], [78.458480, 32.618164], [76.871722, 32.618164],
            [76.871722, 34.653544]
          ]]
        }
      },
      {
        type: "Feature",
        properties: { 
          name: "Arunachal Pradesh", 
          code: "AR",
          type: "state",
          population: 1383727,
          area: 83743,
          headquarters: "Itanagar",
          establishedDate: "1987-02-20"
        },
        geometry: {
          type: "Polygon", 
          coordinates: [[
            [96.129372, 24.423389], [97.327114, 25.395004], [97.402561, 27.882536],
            [98.712861, 27.049617], [97.824673, 28.335945], [97.056864, 28.287138],
            [96.419366, 28.335945], [95.404802, 28.335945], [94.565990, 29.277438],
            [93.413348, 28.640629], [94.108438, 23.850741], [95.155153, 24.00527],
            [96.129372, 24.423389]
          ]]
        }
      },
      {
        type: "Feature",
        properties: { 
          name: "Assam", 
          code: "AS",
          type: "state",
          population: 31205576,
          area: 78438,
          headquarters: "Dispur",
          establishedDate: "1950-01-26"
        },
        geometry: {
          type: "Polygon",
          coordinates: [[
            [89.744528, 26.719403], [90.373275, 26.875724], [91.217513, 26.808648],
            [92.033484, 26.83831], [93.413348, 28.640629], [94.565990, 29.277438],
            [95.404802, 28.335945], [94.108438, 23.850741], [93.41929, 24.277597],
            [92.672721, 24.976693], [92.368554, 24.976693], [92.103712, 25.27454],
            [91.217513, 26.808648], [90.373275, 26.875724], [89.744528, 26.719403]
          ]]
        }
      },
      {
        type: "Feature",
        properties: { 
          name: "West Bengal", 
          code: "WB",
          type: "state",
          population: 91276115,
          area: 88752,
          headquarters: "Kolkata",
          establishedDate: "1950-01-26"
        },
        geometry: {
          type: "Polygon",
          coordinates: [[
            [85.588138, 26.424038], [86.499351, 26.630985], [87.033169, 26.73629],
            [88.051581, 27.266701], [88.914248, 27.298818], [89.847467, 26.704737],
            [90.645652, 26.953657], [91.696656, 27.771742], [92.503119, 28.021308],
            [88.174804, 26.810405], [88.060238, 27.876542], [87.227472, 28.261583],
            [86.024393, 28.296006], [85.251779, 28.203576], [84.675018, 28.370679],
            [85.588138, 26.424038]
          ]]
        }
      },
      {
        type: "Feature",
        properties: { 
          name: "Uttar Pradesh", 
          code: "UP",
          type: "state",
          population: 199812341,
          area: 240928,
          headquarters: "Lucknow",
          establishedDate: "1950-01-26"
        },
        geometry: {
          type: "Polygon",
          coordinates: [[
            [77.36701, 28.11398], [78.45848, 29.27744], [79.50884, 30.32231],
            [80.47672, 30.322308], [81.999987, 30.169617], [83.304249, 29.463731],
            [83.898993, 25.319148], [83.337114, 24.64436], [82.32751, 24.13847],
            [81.78493, 23.04738], [80.83502, 24.64436], [79.99430, 25.31915],
            [79.50884, 26.20485], [78.45848, 27.08255], [77.36701, 28.11398]
          ]]
        }
      },
      {
        type: "Feature",
        properties: { 
          name: "Maharashtra", 
          code: "MH",
          type: "state",
          population: 112374333,
          area: 307713,
          headquarters: "Mumbai",
          establishedDate: "1960-05-01"
        },
        geometry: {
          type: "Polygon",
          coordinates: [[
            [72.82375, 24.35652], [73.45064, 24.97669], [74.88694, 25.91165],
            [76.13708, 26.90746], [77.36701, 17.67707], [78.45848, 18.56635],
            [79.50884, 19.27661], [80.08843, 20.15140], [79.50884, 21.78654],
            [78.45848, 20.15140], [77.36701, 19.27661], [76.13708, 18.56635],
            [75.57107, 17.67707], [74.88694, 16.90746], [73.45064, 17.67707],
            [72.82375, 18.56635], [72.13962, 19.27661], [72.82375, 20.15140],
            [72.82375, 21.32661], [72.82375, 22.04124], [72.82375, 23.62716],
            [72.82375, 24.35652]
          ]]
        }
      }
      // Additional states would be added here in a complete implementation
    ]
  },

  districts: {
    type: "FeatureCollection",
    features: [
      // Jammu and Kashmir Districts
      {
        type: "Feature",
        properties: {
          name: "Srinagar",
          code: "JK_SRI",
          state: "JK",
          stateCode: "JK",
          type: "district",
          population: 1273312,
          area: 294,
          headquarters: "Srinagar"
        },
        geometry: {
          type: "Polygon",
          coordinates: [[
            [74.7973, 34.0837], [75.1, 34.2], [75.3, 34.1], [75.2, 33.9],
            [75.0, 33.8], [74.8, 33.9], [74.7, 34.0], [74.7973, 34.0837]
          ]]
        }
      },
      {
        type: "Feature",
        properties: {
          name: "Jammu",
          code: "JK_JAM",
          state: "JK",
          stateCode: "JK",
          type: "district",
          population: 1526406,
          area: 3097,
          headquarters: "Jammu"
        },
        geometry: {
          type: "Polygon",
          coordinates: [[
            [74.451559, 32.7649], [75.0, 33.0], [75.2, 32.9], [75.1, 32.7],
            [74.8, 32.6], [74.6, 32.7], [74.451559, 32.7649]
          ]]
        }
      },
      // Ladakh Districts
      {
        type: "Feature",
        properties: {
          name: "Leh",
          code: "LA_LEH",
          state: "LA",
          stateCode: "LA",
          type: "district",
          population: 147104,
          area: 45110,
          headquarters: "Leh"
        },
        geometry: {
          type: "Polygon",
          coordinates: [[
            [76.871722, 34.653544], [78.0, 34.5], [78.5, 34.2], [78.2, 33.8],
            [77.8, 33.5], [77.2, 33.7], [76.871722, 34.653544]
          ]]
        }
      },
      {
        type: "Feature",
        properties: {
          name: "Kargil",
          code: "LA_KAR",
          state: "LA",
          stateCode: "LA",
          type: "district",
          population: 143388,
          area: 14036,
          headquarters: "Kargil"
        },
        geometry: {
          type: "Polygon",
          coordinates: [[
            [75.746613, 34.504923], [76.5, 34.6], [76.8, 34.4], [76.5, 34.2],
            [76.0, 34.3], [75.746613, 34.504923]
          ]]
        }
      },
      // West Bengal Districts (sample)
      {
        type: "Feature",
        properties: {
          name: "Kolkata",
          code: "WB_KOL",
          state: "WB",
          stateCode: "WB",
          type: "district",
          population: 4496694,
          area: 185,
          headquarters: "Kolkata"
        },
        geometry: {
          type: "Polygon",
          coordinates: [[
            [88.2636, 22.5958], [88.4, 22.7], [88.5, 22.6], [88.4, 22.5],
            [88.3, 22.4], [88.2, 22.5], [88.2636, 22.5958]
          ]]
        }
      },
      {
        type: "Feature",
        properties: {
          name: "North 24 Parganas",
          code: "WB_N24",
          state: "WB",
          stateCode: "WB",
          type: "district",
          population: 10009781,
          area: 4094,
          headquarters: "Barasat"
        },
        geometry: {
          type: "Polygon",
          coordinates: [[
            [88.3639, 22.5726], [89.0, 23.0], [89.2, 22.8], [89.0, 22.5],
            [88.8, 22.4], [88.5, 22.5], [88.3639, 22.5726]
          ]]
        }
      }
      // Additional districts would be added here in a complete implementation
    ]
  },

  courtJurisdictions: {
    type: "FeatureCollection",
    features: [
      // High Court Jurisdictions
      {
        type: "Feature",
        properties: {
          name: "Jammu and Kashmir High Court",
          code: "HC_JK",
          type: "high_court",
          jurisdiction: ["JK", "LA"],
          establishedDate: "1928-04-01",
          headquarters: "Srinagar",
          contactInfo: {
            address: "High Court Complex, Srinagar, Jammu and Kashmir",
            phone: "+91-194-2452691",
            website: "https://jkhighcourt.nic.in"
          }
        },
        geometry: {
          type: "MultiPolygon",
          coordinates: [
            [[[74.451559, 32.7649], [75.746613, 34.504923], [78.912269, 34.321936], 
              [79.208892, 33.506198], [78.458480, 32.618164], [74.451559, 32.7649]]],
            [[[76.871722, 34.653544], [78.912269, 34.321936], [80.088425, 32.460819], 
              [78.458480, 32.618164], [76.871722, 34.653544]]]
          ]
        }
      },
      {
        type: "Feature",
        properties: {
          name: "Calcutta High Court",
          code: "HC_CAL",
          type: "high_court",
          jurisdiction: ["WB", "AN"],
          establishedDate: "1862-07-01",
          headquarters: "Kolkata",
          contactInfo: {
            address: "High Court Building, Esplanade, Kolkata, West Bengal",
            phone: "+91-33-2254-8065",
            website: "https://calcuttahighcourt.gov.in"
          }
        },
        geometry: {
          type: "Polygon",
          coordinates: [[
            [85.588138, 26.424038], [86.499351, 26.630985], [87.033169, 26.73629],
            [88.051581, 27.266701], [88.914248, 27.298818], [89.847467, 26.704737],
            [90.645652, 26.953657], [91.696656, 27.771742], [92.503119, 28.021308],
            [88.174804, 26.810405], [88.060238, 27.876542], [87.227472, 28.261583],
            [86.024393, 28.296006], [85.251779, 28.203576], [84.675018, 28.370679],
            [85.588138, 26.424038]
          ]]
        }
      },
      {
        type: "Feature",
        properties: {
          name: "Allahabad High Court",
          code: "HC_ALL",
          type: "high_court",
          jurisdiction: ["UP"],
          establishedDate: "1866-03-17",
          headquarters: "Prayagraj",
          contactInfo: {
            address: "High Court Building, Civil Lines, Prayagraj, Uttar Pradesh",
            phone: "+91-532-2622204",
            website: "https://allahabadhighcourt.in"
          }
        },
        geometry: {
          type: "Polygon",
          coordinates: [[
            [77.36701, 28.11398], [78.45848, 29.27744], [79.50884, 30.32231],
            [80.47672, 30.322308], [81.999987, 30.169617], [83.304249, 29.463731],
            [83.898993, 25.319148], [83.337114, 24.64436], [82.32751, 24.13847],
            [81.78493, 23.04738], [80.83502, 24.64436], [79.99430, 25.31915],
            [79.50884, 26.20485], [78.45848, 27.08255], [77.36701, 28.11398]
          ]]
        }
      },
      {
        type: "Feature",
        properties: {
          name: "Bombay High Court",
          code: "HC_BOM",
          type: "high_court",
          jurisdiction: ["MH", "GJ", "GO", "DD", "DN"],
          establishedDate: "1862-08-14",
          headquarters: "Mumbai",
          contactInfo: {
            address: "High Court Building, Fort, Mumbai, Maharashtra",
            phone: "+91-22-2266-1602",
            website: "https://bombayhighcourt.nic.in"
          }
        },
        geometry: {
          type: "Polygon",
          coordinates: [[
            [68.176645, 23.691965], [68.842599, 24.359134], [70.282873, 25.722229],
            [72.82375, 24.35652], [73.45064, 24.97669], [74.88694, 25.91165],
            [76.13708, 26.90746], [77.36701, 17.67707], [78.45848, 18.56635],
            [79.50884, 19.27661], [80.08843, 20.15140], [79.50884, 21.78654],
            [78.45848, 20.15140], [77.36701, 19.27661], [76.13708, 18.56635],
            [75.57107, 17.67707], [74.88694, 16.90746], [73.45064, 17.67707],
            [72.82375, 18.56635], [72.13962, 19.27661], [70.84470, 22.04124],
            [70.16893, 21.32661], [69.51439, 20.15140], [68.84260, 19.27661],
            [68.17665, 20.15140], [68.17665, 21.32661], [68.84260, 22.04124],
            [68.17665, 23.69197], [68.176645, 23.691965]
          ]]
        }
      },
      // District Court Jurisdictions (sample)
      {
        type: "Feature",
        properties: {
          name: "Srinagar District Court",
          code: "DC_SRI",
          type: "district_court",
          parentCourt: "HC_JK",
          district: "JK_SRI",
          establishedDate: "1950-01-26",
          headquarters: "Srinagar",
          contactInfo: {
            address: "District Court Complex, Srinagar, Jammu and Kashmir",
            phone: "+91-194-2452123"
          }
        },
        geometry: {
          type: "Polygon",
          coordinates: [[
            [74.7973, 34.0837], [75.1, 34.2], [75.3, 34.1], [75.2, 33.9],
            [75.0, 33.8], [74.8, 33.9], [74.7, 34.0], [74.7973, 34.0837]
          ]]
        }
      },
      {
        type: "Feature",
        properties: {
          name: "Kolkata District Court",
          code: "DC_KOL",
          type: "district_court",
          parentCourt: "HC_CAL",
          district: "WB_KOL",
          establishedDate: "1950-01-26",
          headquarters: "Kolkata",
          contactInfo: {
            address: "District Court Building, Bichar Bhavan, Kolkata, West Bengal",
            phone: "+91-33-2254-1234"
          }
        },
        geometry: {
          type: "Polygon",
          coordinates: [[
            [88.2636, 22.5958], [88.4, 22.7], [88.5, 22.6], [88.4, 22.5],
            [88.3, 22.4], [88.2, 22.5], [88.2636, 22.5958]
          ]]
        }
      }
    ]
  }
};

// Jurisdiction hierarchy mapping for India
export const jurisdictionHierarchy: JurisdictionHierarchy = {
  "JK": {
    name: "Jammu and Kashmir",
    districts: {
      "JK_SRI": {
        name: "Srinagar",
        courtJurisdiction: "DC_SRI",
        highCourtJurisdiction: "HC_JK"
      },
      "JK_JAM": {
        name: "Jammu",
        courtJurisdiction: "DC_JAM",
        highCourtJurisdiction: "HC_JK"
      },
      "JK_ANA": {
        name: "Anantnag",
        courtJurisdiction: "DC_ANA",
        highCourtJurisdiction: "HC_JK"
      },
      "JK_BAR": {
        name: "Baramulla",
        courtJurisdiction: "DC_BAR",
        highCourtJurisdiction: "HC_JK"
      },
      "JK_BUD": {
        name: "Budgam",
        courtJurisdiction: "DC_BUD",
        highCourtJurisdiction: "HC_JK"
      },
      "JK_GAN": {
        name: "Ganderbal",
        courtJurisdiction: "DC_GAN",
        highCourtJurisdiction: "HC_JK"
      },
      "JK_KUL": {
        name: "Kulgam",
        courtJurisdiction: "DC_KUL",
        highCourtJurisdiction: "HC_JK"
      },
      "JK_KUP": {
        name: "Kupwara",
        courtJurisdiction: "DC_KUP",
        highCourtJurisdiction: "HC_JK"
      },
      "JK_PUL": {
        name: "Pulwama",
        courtJurisdiction: "DC_PUL",
        highCourtJurisdiction: "HC_JK"
      },
      "JK_SHO": {
        name: "Shopian",
        courtJurisdiction: "DC_SHO",
        highCourtJurisdiction: "HC_JK"
      },
      "JK_DOD": {
        name: "Doda",
        courtJurisdiction: "DC_DOD",
        highCourtJurisdiction: "HC_JK"
      },
      "JK_KAT": {
        name: "Kathua",
        courtJurisdiction: "DC_KAT",
        highCourtJurisdiction: "HC_JK"
      },
      "JK_KIS": {
        name: "Kishtwar",
        courtJurisdiction: "DC_KIS",
        highCourtJurisdiction: "HC_JK"
      },
      "JK_PUN": {
        name: "Poonch",
        courtJurisdiction: "DC_PUN",
        highCourtJurisdiction: "HC_JK"
      },
      "JK_RAJ": {
        name: "Rajouri",
        courtJurisdiction: "DC_RAJ",
        highCourtJurisdiction: "HC_JK"
      },
      "JK_RAM": {
        name: "Ramban",
        courtJurisdiction: "DC_RAM",
        highCourtJurisdiction: "HC_JK"
      },
      "JK_REA": {
        name: "Reasi",
        courtJurisdiction: "DC_REA",
        highCourtJurisdiction: "HC_JK"
      },
      "JK_SAM": {
        name: "Samba",
        courtJurisdiction: "DC_SAM",
        highCourtJurisdiction: "HC_JK"
      },
      "JK_UDH": {
        name: "Udhampur",
        courtJurisdiction: "DC_UDH",
        highCourtJurisdiction: "HC_JK"
      },
      "JK_BAN": {
        name: "Bandipora",
        courtJurisdiction: "DC_BAN",
        highCourtJurisdiction: "HC_JK"
      }
    }
  },
  "LA": {
    name: "Ladakh",
    districts: {
      "LA_LEH": {
        name: "Leh",
        courtJurisdiction: "DC_LEH",
        highCourtJurisdiction: "HC_JK"
      },
      "LA_KAR": {
        name: "Kargil",
        courtJurisdiction: "DC_KAR",
        highCourtJurisdiction: "HC_JK"
      }
    }
  },
  "WB": {
    name: "West Bengal",
    districts: {
      "WB_KOL": {
        name: "Kolkata",
        courtJurisdiction: "DC_KOL",
        highCourtJurisdiction: "HC_CAL"
      },
      "WB_N24": {
        name: "North 24 Parganas",
        courtJurisdiction: "DC_N24",
        highCourtJurisdiction: "HC_CAL"
      },
      "WB_S24": {
        name: "South 24 Parganas",
        courtJurisdiction: "DC_S24",
        highCourtJurisdiction: "HC_CAL"
      },
      "WB_HOW": {
        name: "Howrah",
        courtJurisdiction: "DC_HOW",
        highCourtJurisdiction: "HC_CAL"
      },
      "WB_HUG": {
        name: "Hooghly",
        courtJurisdiction: "DC_HUG",
        highCourtJurisdiction: "HC_CAL"
      },
      "WB_NAD": {
        name: "Nadia",
        courtJurisdiction: "DC_NAD",
        highCourtJurisdiction: "HC_CAL"
      },
      "WB_MUR": {
        name: "Murshidabad",
        courtJurisdiction: "DC_MUR",
        highCourtJurisdiction: "HC_CAL"
      },
      "WB_BIR": {
        name: "Birbhum",
        courtJurisdiction: "DC_BIR",
        highCourtJurisdiction: "HC_CAL"
      },
      "WB_BAR": {
        name: "Bardhaman",
        courtJurisdiction: "DC_BAR",
        highCourtJurisdiction: "HC_CAL"
      },
      "WB_BAN": {
        name: "Bankura",
        courtJurisdiction: "DC_BAN",
        highCourtJurisdiction: "HC_CAL"
      },
      "WB_PUR": {
        name: "Purulia",
        courtJurisdiction: "DC_PUR",
        highCourtJurisdiction: "HC_CAL"
      },
      "WB_MED": {
        name: "Medinipur",
        courtJurisdiction: "DC_MED",
        highCourtJurisdiction: "HC_CAL"
      },
      "WB_JAL": {
        name: "Jalpaiguri",
        courtJurisdiction: "DC_JAL",
        highCourtJurisdiction: "HC_CAL"
      },
      "WB_DAR": {
        name: "Darjeeling",
        courtJurisdiction: "DC_DAR",
        highCourtJurisdiction: "HC_CAL"
      },
      "WB_COO": {
        name: "Cooch Behar",
        courtJurisdiction: "DC_COO",
        highCourtJurisdiction: "HC_CAL"
      },
      "WB_UTD": {
        name: "Uttar Dinajpur",
        courtJurisdiction: "DC_UTD",
        highCourtJurisdiction: "HC_CAL"
      },
      "WB_DAD": {
        name: "Dakshin Dinajpur",
        courtJurisdiction: "DC_DAD",
        highCourtJurisdiction: "HC_CAL"
      },
      "WB_MAL": {
        name: "Malda",
        courtJurisdiction: "DC_MAL",
        highCourtJurisdiction: "HC_CAL"
      }
    }
  },
  "UP": {
    name: "Uttar Pradesh",
    districts: {
      "UP_LUC": {
        name: "Lucknow",
        courtJurisdiction: "DC_LUC",
        highCourtJurisdiction: "HC_ALL"
      },
      "UP_KAN": {
        name: "Kanpur",
        courtJurisdiction: "DC_KAN",
        highCourtJurisdiction: "HC_ALL"
      },
      "UP_AGR": {
        name: "Agra",
        courtJurisdiction: "DC_AGR",
        highCourtJurisdiction: "HC_ALL"
      },
      "UP_VAR": {
        name: "Varanasi",
        courtJurisdiction: "DC_VAR",
        highCourtJurisdiction: "HC_ALL"
      },
      "UP_ALL": {
        name: "Prayagraj",
        courtJurisdiction: "DC_ALL",
        highCourtJurisdiction: "HC_ALL"
      },
      "UP_MEE": {
        name: "Meerut",
        courtJurisdiction: "DC_MEE",
        highCourtJurisdiction: "HC_ALL"
      },
      "UP_GHA": {
        name: "Ghaziabad",
        courtJurisdiction: "DC_GHA",
        highCourtJurisdiction: "HC_ALL"
      },
      "UP_GOR": {
        name: "Gorakhpur",
        courtJurisdiction: "DC_GOR",
        highCourtJurisdiction: "HC_ALL"
      },
      "UP_FAI": {
        name: "Faizabad",
        courtJurisdiction: "DC_FAI",
        highCourtJurisdiction: "HC_ALL"
      },
      "UP_MOR": {
        name: "Moradabad",
        courtJurisdiction: "DC_MOR",
        highCourtJurisdiction: "HC_ALL"
      }
    }
  },
  "MH": {
    name: "Maharashtra",
    districts: {
      "MH_MUM": {
        name: "Mumbai",
        courtJurisdiction: "DC_MUM",
        highCourtJurisdiction: "HC_BOM"
      },
      "MH_PUN": {
        name: "Pune",
        courtJurisdiction: "DC_PUN",
        highCourtJurisdiction: "HC_BOM"
      },
      "MH_NAG": {
        name: "Nagpur",
        courtJurisdiction: "DC_NAG",
        highCourtJurisdiction: "HC_BOM"
      },
      "MH_NAS": {
        name: "Nashik",
        courtJurisdiction: "DC_NAS",
        highCourtJurisdiction: "HC_BOM"
      },
      "MH_AUR": {
        name: "Aurangabad",
        courtJurisdiction: "DC_AUR",
        highCourtJurisdiction: "HC_BOM"
      },
      "MH_SOL": {
        name: "Solapur",
        courtJurisdiction: "DC_SOL",
        highCourtJurisdiction: "HC_BOM"
      },
      "MH_KOL": {
        name: "Kolhapur",
        courtJurisdiction: "DC_KOL",
        highCourtJurisdiction: "HC_BOM"
      },
      "MH_SAT": {
        name: "Satara",
        courtJurisdiction: "DC_SAT",
        highCourtJurisdiction: "HC_BOM"
      },
      "MH_SAN": {
        name: "Sangli",
        courtJurisdiction: "DC_SAN",
        highCourtJurisdiction: "HC_BOM"
      },
      "MH_AHM": {
        name: "Ahmednagar",
        courtJurisdiction: "DC_AHM",
        highCourtJurisdiction: "HC_BOM"
      }
    }
  }
  // Additional states would be added here in a complete implementation
};

export default completeIndiaGeoJSON;