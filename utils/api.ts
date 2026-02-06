// API utility functions and error handling

import { API_BASE_URL } from '../config';

export interface ApiError {
  message: string;
  status: number;
  code?: string;
}

export class ApiClient {
  private apiKey: string;

  constructor(apiKey: string) {
    this.apiKey = apiKey;
  }

  private async request<T>(endpoint: string, options: RequestInit = {}): Promise<T> {
    const headers = {
      'Authorization': `Bearer ${this.apiKey}`,
      'Content-Type': 'application/json',
      ...options.headers,
    };

    const url = `${API_BASE_URL}${endpoint}`;
    
    try {
      const response = await fetch(url, {
        ...options,
        headers,
      });

      if (!response.ok) {
        const errorData = await response.json().catch(() => ({}));
        const error: ApiError = {
          message: errorData.message || `HTTP ${response.status}: ${response.statusText}`,
          status: response.status,
          code: errorData.code,
        };
        throw error;
      }

      return response.json();
    } catch (error) {
      if ((error as ApiError).status) {
        throw error; // Re-throw ApiError
      }
      // Network or parsing error
      throw {
        message: error instanceof Error ? error.message : 'Network error occurred',
        status: 0,
      } as ApiError;
    }
  }

  // Admin endpoints
  async getStats() {
    return this.request('/api/v1/admin/stats');
  }

  async getSuggestions(status: string) {
    return this.request(`/api/v1/admin/suggestions?status=${status}`);
  }

  async getSuggestion(id: number) {
    return this.request(`/api/v1/admin/suggestions/${id}`);
  }

  async approveSuggestion(id: number) {
    return this.request(`/api/v1/admin/suggestions/${id}/approve`, {
      method: 'POST',
    });
  }

  async rejectSuggestion(id: number, reason?: string) {
    return this.request(`/api/v1/admin/suggestions/${id}/reject`, {
      method: 'POST',
      body: JSON.stringify({ reason }),
    });
  }

  async deleteSuggestion(id: number) {
    return this.request(`/api/v1/admin/suggestions/${id}`, {
      method: 'DELETE',
    });
  }

  async checkHealth() {
    return this.request('/api/v1/admin/health');
  }

  // Song endpoints
  async getSongs(params: { limit?: number; page?: number; search?: string } = {}) {
    const queryParams = new URLSearchParams();
    if (params.limit) queryParams.set('limit', params.limit.toString());
    if (params.page) queryParams.set('page', params.page.toString());
    if (params.search) queryParams.set('search', params.search);
    
    const query = queryParams.toString();
    return this.request(`/api/v1/songs${query ? `?${query}` : ''}`);
  }

  async getSong(id: string) {
    return this.request(`/api/v1/songs/${id}`);
  }

  // Note: This endpoint needs to be implemented in your API
  async updateSong(id: string, data: any) {
    return this.request(`/api/v1/songs/${id}`, {
      method: 'PUT',
      body: JSON.stringify(data),
    });
  }

  // Artist endpoints
  async getArtists(params: { limit?: number; page?: number; search?: string } = {}) {
    const queryParams = new URLSearchParams();
    if (params.limit) queryParams.set('limit', params.limit.toString());
    if (params.page) queryParams.set('page', params.page.toString());
    if (params.search) queryParams.set('search', params.search);
    
    const query = queryParams.toString();
    return this.request(`/api/v1/artists${query ? `?${query}` : ''}`);
  }

  async getArtist(id: string) {
    return this.request(`/api/v1/artists/${id}`);
  }

  // Lyrics endpoints
  async getLyric(id: string) {
    return this.request(`/api/v1/lyrics/${id}`);
  }

  // Search endpoint
  async search(query: string) {
    return this.request(`/api/v1/search?q=${encodeURIComponent(query)}`);
  }
}

// Helper function to format API errors for display
export function formatApiError(error: unknown): string {
  if (!error) return 'Unknown error occurred';
  
  if (typeof error === 'object' && 'message' in error) {
    const apiError = error as ApiError;
    
    // Handle specific status codes
    switch (apiError.status) {
      case 401:
        return 'Unauthorized - Invalid or expired API key';
      case 403:
        return 'Forbidden - Insufficient permissions';
      case 404:
        return 'Resource not found';
      case 429:
        return 'Too many requests - Please wait and try again';
      case 500:
        return 'Server error - Please try again later';
      case 0:
        return 'Network error - Please check your connection';
      default:
        return apiError.message || 'An error occurred';
    }
  }
  
  if (error instanceof Error) {
    return error.message;
  }
  
  return String(error);
}
