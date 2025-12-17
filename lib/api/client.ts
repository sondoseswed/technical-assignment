/**
 * API Client - Centralized API communication layer
 * Separates API logic from UI components (Single Responsibility Principle)
 */

import type {
  Category,
  Department,
  Tag,
  DocumentUploadResponse,
  SearchRequest,
  SearchResponse,
  ErrorResponse,
} from '@/types/api';

const API_BASE_URL = '/api';

class ApiError extends Error {
  constructor(
    message: string,
    public status: number,
    public details?: Record<string, string>
  ) {
    super(message);
    this.name = 'ApiError';
  }
}

/**
 * Generic fetch wrapper with error handling
 */
async function fetchApi<T>(
  endpoint: string,
  options?: RequestInit
): Promise<T> {
  const response = await fetch(`${API_BASE_URL}${endpoint}`, {
    ...options,
    headers: {
      ...options?.headers,
    },
  });

  if (!response.ok) {
    const errorData: ErrorResponse = await response.json().catch(() => ({
      error: 'An error occurred',
    }));
    throw new ApiError(
      errorData.error || 'Request failed',
      response.status,
      errorData.details
    );
  }

  return response.json();
}

/**
 * API Service - Encapsulates all API calls
 * This follows the Service pattern to keep business logic out of components
 */
export const apiService = {
  /**
   * Get all categories
   */
  async getCategories(): Promise<Category[]> {
    // Simulate network delay
    await new Promise((resolve) => setTimeout(resolve, 300));
    return fetchApi<Category[]>('/categories');
  },

  /**
   * Get all departments
   */
  async getDepartments(): Promise<Department[]> {
    await new Promise((resolve) => setTimeout(resolve, 300));
    return fetchApi<Department[]>('/departments');
  },

  /**
   * Get tags with optional search
   */
  async getTags(search?: string, limit = 20): Promise<Tag[]> {
    await new Promise((resolve) => setTimeout(resolve, 300));
    const params = new URLSearchParams();
    if (search) params.append('search', search);
    params.append('limit', limit.toString());
    return fetchApi<Tag[]>(`/tags?${params.toString()}`);
  },

  /**
   * Upload document with metadata
   */
  async uploadDocument(
    data: FormData
  ): Promise<DocumentUploadResponse> {
    await new Promise((resolve) => setTimeout(resolve, 500));
    const response = await fetch(`${API_BASE_URL}/documents`, {
      method: 'POST',
      body: data,
    });

    if (!response.ok) {
      const errorData: ErrorResponse = await response.json().catch(() => ({
        error: 'Upload failed',
      }));
      throw new ApiError(
        errorData.error || 'Upload failed',
        response.status,
        errorData.details
      );
    }

    return response.json();
  },

  /**
   * Search documents
   */
  async searchDocuments(request: SearchRequest): Promise<SearchResponse> {
    await new Promise((resolve) => setTimeout(resolve, 400));
    return fetchApi<SearchResponse>('/search', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(request),
    });
  },
};


