/**
 * TypeScript types derived from OpenAPI specification
 * These types ensure type safety across the application
 */

// Category schema
export interface Category {
  id: string;
  name: string;
  documentCount?: number;
}

// Department schema
export interface Department {
  id: string;
  name: string;
}

// Tag schema
export interface Tag {
  id: string;
  name: string;
  count?: number;
}

// Document Upload Request
export interface DocumentUploadRequest {
  file: File;
  title: string;
  description?: string;
  categoryId: string;
  departmentId: string;
  tags?: string[];
}

// Document Upload Response
export interface DocumentUploadResponse {
  id: string;
  title: string;
  message: string;
}

// Search Request
export interface SearchRequest {
  query?: string;
  filters?: {
    categories?: string[];
    tags?: string[];
    dateRange?: {
      from?: string;
      to?: string;
    };
  };
  sort?: {
    field?: 'relevance' | 'date' | 'title';
    order?: 'asc' | 'desc';
  };
  page?: number;
  pageSize?: number;
}

// Search Result
export interface SearchResult {
  id: string;
  title: string;
  description: string;
  category: string;
  tags: string[];
  createdAt: string;
  highlights?: {
    title?: string;
    description?: string;
  };
}

// Search Response
export interface SearchResponse {
  results: SearchResult[];
  pagination: {
    page: number;
    pageSize: number;
    totalResults: number;
    totalPages: number;
  };
}

// Error Response
export interface ErrorResponse {
  error: string;
  details?: Record<string, string>;
}


