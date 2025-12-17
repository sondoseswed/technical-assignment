/**
 * TanStack Query hooks for API calls
 * Encapsulates data fetching, caching, and state management
 * Keeps components clean by extracting data fetching logic
 */

'use client';

import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { apiService } from './client';
import type { SearchRequest } from '@/types/api';

// Query keys for cache management
export const queryKeys = {
  categories: ['categories'] as const,
  departments: ['departments'] as const,
  tags: (search?: string, limit?: number) =>
    ['tags', search, limit] as const,
  // Root cause: TanStack Query uses structural comparison for query keys.
  // When a complex object is passed directly, nested array/object changes might not be detected.
  // Solution: Serialize the request into a stable, deterministic query key structure
  // that TanStack Query can properly compare.
  search: (request: SearchRequest) => {
    // Create a stable, serializable query key that captures all filter changes
    const keyParts: (string | number | undefined)[] = ['search'];
    
    if (request.query) {
      keyParts.push('q', request.query);
    }
    
    if (request.filters) {
      if (request.filters.categories?.length) {
        keyParts.push('cat', ...[...request.filters.categories].sort());
      }
      if (request.filters.tags?.length) {
        keyParts.push('tag', ...[...request.filters.tags].sort());
      }
      if (request.filters.dateRange) {
        if (request.filters.dateRange.from) {
          keyParts.push('from', request.filters.dateRange.from);
        }
        if (request.filters.dateRange.to) {
          keyParts.push('to', request.filters.dateRange.to);
        }
      }
    }
    
    keyParts.push('page', request.page || 1);
    keyParts.push('size', request.pageSize || 20);
    
    return keyParts as const;
  },
};

/**
 * Hook to fetch categories
 */
export function useCategories() {
  return useQuery({
    queryKey: queryKeys.categories,
    queryFn: () => apiService.getCategories(),
    staleTime: 5 * 60 * 1000, // 5 minutes
  });
}

/**
 * Hook to fetch departments
 */
export function useDepartments() {
  return useQuery({
    queryKey: queryKeys.departments,
    queryFn: () => apiService.getDepartments(),
    staleTime: 5 * 60 * 1000,
  });
}

/**
 * Hook to fetch tags with search
 */
export function useTags(search?: string, limit = 20) {
  return useQuery({
    queryKey: queryKeys.tags(search, limit),
    queryFn: () => apiService.getTags(search, limit),
    staleTime: 2 * 60 * 1000,
  });
}

/**
 * Hook to upload document
 */
export function useUploadDocument() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (data: FormData) => apiService.uploadDocument(data),
    onSuccess: () => {
      // Invalidate all search queries to show new document
      queryClient.invalidateQueries({ queryKey: ['search'] });
      // Also invalidate categories and tags to update counts
      queryClient.invalidateQueries({ queryKey: ['categories'] });
      queryClient.invalidateQueries({ queryKey: ['tags'] });
    },
  });
}

/**
 * Hook to search documents
 */
export function useSearchDocuments(request: SearchRequest) {
  return useQuery({
    queryKey: queryKeys.search(request),
    queryFn: () => apiService.searchDocuments(request),
    enabled: true, // Always enabled, can be optimized based on requirements
    staleTime: 0, // Always consider data stale to ensure fresh results after upload
    // Root cause: TanStack Query uses deep equality for query keys by default.
    // When filters object changes, if the reference is the same, it won't refetch.
    // By ensuring the request object is properly serialized in the query key,
    // any filter change will trigger a new query. The queryKey already handles this
    // correctly, but we need to ensure the request object structure matches exactly.
  });
}


