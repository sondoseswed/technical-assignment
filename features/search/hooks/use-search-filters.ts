/**
 * Custom hook for managing search filters state
 * Extracts filter logic from UI components
 */

'use client';

import { useState, useCallback } from 'react';

export interface SearchFilters {
  categories: string[];
  tags: string[];
  dateRange: {
    from?: string;
    to?: string;
  };
}

export function useSearchFilters() {
  const [filters, setFilters] = useState<SearchFilters>({
    categories: [],
    tags: [],
    dateRange: {},
  });

  const toggleCategory = useCallback((categoryId: string) => {
    setFilters((prev) => ({
      ...prev,
      categories: prev.categories.includes(categoryId)
        ? prev.categories.filter((id) => id !== categoryId)
        : [...prev.categories, categoryId],
    }));
  }, []);

  const toggleTag = useCallback((tagId: string) => {
    setFilters((prev) => ({
      ...prev,
      tags: prev.tags.includes(tagId)
        ? prev.tags.filter((id) => id !== tagId)
        : [...prev.tags, tagId],
    }));
  }, []);

  const setDateRange = useCallback(
    (from?: string, to?: string) => {
      setFilters((prev) => ({
        ...prev,
        dateRange: { from, to },
      }));
    },
    []
  );

  const clearFilters = useCallback(() => {
    setFilters({
      categories: [],
      tags: [],
      dateRange: {},
    });
  }, []);

  return {
    filters,
    toggleCategory,
    toggleTag,
    setDateRange,
    clearFilters,
  };
}


