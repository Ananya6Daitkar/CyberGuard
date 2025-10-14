/**
 * API client for Python Flask backend
 * Handles communication with ML-powered endpoints for hotspots and alerts
 */

// Configuration
const PYTHON_BACKEND_URL = process.env.NEXT_PUBLIC_PYTHON_BACKEND_URL || 'http://localhost:8000';

// Types for Python backend responses
export interface Hotspot {
  id: number;
  lat: number;
  lng: number;
  risk: number; // 0.0 to 1.0
}

export interface Alert {
  zone_id: number;
  human_readable_location: string;
  lat: number;
  lng: number;
  criticality_score: number; // 0-100
  recent_complaints: number;
}

export interface LEOCase {
  case_id: string;
  status: string;
  summary: string;
  created_date: string;
  priority: string;
}

export interface LEOCaseDetails extends LEOCase {
  details: string;
  last_updated: string;
  assigned_officer: string;
  evidence_count: number;
  witness_count: number;
}

export interface HealthStatus {
  status: 'healthy' | 'degraded' | 'error';
  timestamp: string;
  components: {
    ml_models: string;
    data_files: string;
    hotspot_calculation: string;
  };
  metrics: {
    hotspot_count: number;
    data_rows: number;
  };
}

// Error types
export class PythonAPIError extends Error {
  constructor(
    message: string,
    public status?: number,
    public fallback?: boolean,
    public data?: any
  ) {
    super(message);
    this.name = 'PythonAPIError';
  }
}

// Base API client class
class PythonAPIClient {
  private baseUrl: string;

  constructor(baseUrl: string = PYTHON_BACKEND_URL) {
    this.baseUrl = baseUrl;
  }

  /**
   * Make a request to the Python backend with proper error handling
   */
  private async makeRequest<T>(
    endpoint: string,
    options: RequestInit = {}
  ): Promise<T> {
    const url = `${this.baseUrl}${endpoint}`;
    
    try {
      // Add timeout to fail fast when backend is unavailable
      const controller = new AbortController();
      const timeoutId = setTimeout(() => controller.abort(), 3000); // 3 second timeout
      
      const response = await fetch(url, {
        ...options,
        headers: {
          'Content-Type': 'application/json',
          ...options.headers,
        },
        signal: controller.signal,
      });
      
      clearTimeout(timeoutId);

      if (!response.ok) {
        let errorMessage = `HTTP ${response.status}: ${response.statusText}`;
        let errorData = null;
        let fallback = false;

        try {
          const errorResponse = await response.json();
          errorMessage = errorResponse.message || errorResponse.error || errorMessage;
          errorData = errorResponse.data;
          fallback = errorResponse.fallback || false;
        } catch {
          // If we can't parse the error response, use the default message
        }

        throw new PythonAPIError(errorMessage, response.status, fallback, errorData);
      }

      const data = await response.json();
      return data;
    } catch (error) {
      if (error instanceof PythonAPIError) {
        throw error;
      }

      // Handle timeout errors
      if (error instanceof Error && error.name === 'AbortError') {
        throw new PythonAPIError(
          'Python backend connection timeout. Service may be unavailable.',
          0,
          true
        );
      }

      // Network or other errors
      if (error instanceof TypeError && error.message.includes('fetch')) {
        throw new PythonAPIError(
          'Unable to connect to Python backend. Please ensure the service is running.',
          0,
          true
        );
      }

      throw new PythonAPIError(
        error instanceof Error ? error.message : 'Unknown error occurred',
        0,
        true
      );
    }
  }

  /**
   * Get health status of the Python backend
   */
  async getHealthStatus(): Promise<HealthStatus> {
    return this.makeRequest<HealthStatus>('/api/health');
  }

  /**
   * Test CORS configuration
   */
  async testCORS(): Promise<any> {
    return this.makeRequest('/api/cors-test');
  }

  /**
   * Get predicted cybercrime hotspots with risk scores
   */
  async getHotspots(): Promise<Hotspot[]> {
    return this.makeRequest<Hotspot[]>('/api/hotspots');
  }

  /**
   * Get intelligent alerts based on ML predictions
   */
  async getAlerts(options: {
    lang?: string;
    limit?: number;
  } = {}): Promise<Alert[]> {
    const { lang = 'en', limit = 10 } = options;
    const params = new URLSearchParams({
      lang,
      limit: limit.toString(),
    });

    return this.makeRequest<Alert[]>(`/api/alerts?${params}`);
  }

  /**
   * Get law enforcement cases
   */
  async getLEOCases(): Promise<LEOCase[]> {
    return this.makeRequest<LEOCase[]>('/api/leo/cases');
  }

  /**
   * Get details for a specific case
   */
  async getLEOCaseDetails(caseId: string): Promise<LEOCaseDetails> {
    if (!caseId || !caseId.trim()) {
      throw new PythonAPIError('Case ID is required');
    }
    return this.makeRequest<LEOCaseDetails>(`/api/leo/case/${encodeURIComponent(caseId)}`);
  }

  /**
   * Update a law enforcement case
   */
  async updateLEOCase(
    caseId: string,
    updateData: {
      status?: string;
      notes?: string;
      assigned_officer?: string;
      priority?: string;
    }
  ): Promise<{ status: string; case_id: string; updated_fields: string[]; timestamp: string }> {
    if (!caseId || !caseId.trim()) {
      throw new PythonAPIError('Case ID is required');
    }

    if (!updateData || Object.keys(updateData).length === 0) {
      throw new PythonAPIError('Update data is required');
    }

    return this.makeRequest(`/api/leo/case/${encodeURIComponent(caseId)}`, {
      method: 'POST',
      body: JSON.stringify(updateData),
    });
  }
}

// Create and export a singleton instance
export const pythonApiClient = new PythonAPIClient();

// Export the class for testing or custom instances
export { PythonAPIClient };

// Utility functions for error handling
export const isPythonAPIError = (error: any): error is PythonAPIError => {
  return error instanceof PythonAPIError;
};

export const shouldUseFallback = (error: any): boolean => {
  return isPythonAPIError(error) && error.fallback === true;
};

// React hook for Python API calls with error handling
export const usePythonAPI = () => {
  return {
    client: pythonApiClient,
    isPythonAPIError,
    shouldUseFallback,
  };
};