/**
 * Main Search Results Page Component
 * Orchestrates search, filters, and results display
 */

'use client';

import { useState, useEffect, useMemo } from 'react';
import { useSearchDocuments, useCategories, useTags } from '@/lib/api/hooks';
import { useSearchFilters } from '../hooks/use-search-filters';
import { SearchInput } from './search-input';
import { FilterPanel } from './filter-panel';
import { DocumentCard } from './document-card';
import { DocumentListItem } from './document-list-item';
import { Pagination } from './pagination';
import { ViewToggle, useViewMode } from './view-toggle';
import { Button } from '@/components/ui/button';

export function SearchResultsPage() {
  const [searchQuery, setSearchQuery] = useState('');
  const [page, setPage] = useState(1);
  const [pageSize, setPageSize] = useState(20);
  const [viewMode, setViewMode] = useViewMode();
  const { filters, toggleCategory, toggleTag, setDateRange, clearFilters } =
    useSearchFilters();

  // Reset page to 1 when filters change (except page/pageSize changes)
  // Root cause: When filters change, we should start from page 1, but the page state
  // wasn't being reset, causing confusion about which page of filtered results to show.
  // Reset page to 1 when filters change (except page/pageSize changes)
  // Root cause: When filters change, we should start from page 1, but the page state
  // wasn't being reset, causing confusion about which page of filtered results to show.
  useEffect(() => {
    setPage(1);
  }, [
    JSON.stringify([...filters.categories].sort()),
    JSON.stringify([...filters.tags].sort()),
    filters.dateRange.from,
    filters.dateRange.to,
  ]);

  // Get categories and tags data to map IDs to names
  const { data: categoriesData } = useCategories();
  const { data: tagsData } = useTags();

  // Root cause: The useMemo was creating a new object on every render even when dependencies
  // didn't change, or the filters object reference wasn't changing when filter state updated.
  // By explicitly depending on filter properties and ensuring proper object structure,
  // TanStack Query will detect changes and trigger refetch.
  // 
  // CRITICAL BUG FIX: Filters store category/tag IDs, but API expects names.
  // Root cause: Filter panel stores IDs (e.g., "1", "tag-1") but API filters by names
  // (e.g., "Finance", "quarterly"). Solution: Convert IDs to names before sending request.
  const searchRequest = useMemo(
    () => {
      // Build filters object only with defined values to match OpenAPI schema exactly
      const filterObj: SearchRequest['filters'] = {};
      
      // Convert category IDs to names
      if (filters.categories.length > 0 && categoriesData) {
        const categoryNames = filters.categories
          .map((id) => categoriesData.find((cat) => cat.id === id)?.name)
          .filter((name): name is string => !!name)
          .sort();
        if (categoryNames.length > 0) {
          filterObj.categories = categoryNames;
        }
      }
      
      // Convert tag IDs to names
      if (filters.tags.length > 0 && tagsData) {
        const tagNames = filters.tags
          .map((id) => tagsData.find((tag) => tag.id === id)?.name)
          .filter((name): name is string => !!name)
          .sort();
        if (tagNames.length > 0) {
          filterObj.tags = tagNames;
        }
      }
      
      if (filters.dateRange.from || filters.dateRange.to) {
        filterObj.dateRange = {
          ...(filters.dateRange.from && { from: filters.dateRange.from }),
          ...(filters.dateRange.to && { to: filters.dateRange.to }),
        };
      }

      return {
        ...(searchQuery && { query: searchQuery }),
        ...(Object.keys(filterObj).length > 0 && { filters: filterObj }),
        page,
        pageSize,
      };
    },
    // Explicitly depend on filter array contents, not just the array reference
    // Root cause: Array references don't change when contents change, so React/TanStack
    // Query wasn't detecting filter updates. By using JSON.stringify for arrays and
    // individual properties for primitives, we ensure all changes are detected.
    // Also depend on categories/tags data to ensure ID-to-name conversion happens when data loads
    [
      searchQuery,
      JSON.stringify([...filters.categories].sort()),
      JSON.stringify([...filters.tags].sort()),
      filters.dateRange.from,
      filters.dateRange.to,
      page,
      pageSize,
      // Include categories/tags data so conversion happens when they load
      JSON.stringify(categoriesData?.map(c => c.id) || []),
      JSON.stringify(tagsData?.map(t => t.id) || []),
    ]
  );

  const { data, isLoading, refetch } = useSearchDocuments(searchRequest);

  const handleSearch = (query: string) => {
    setSearchQuery(query);
    setPage(1); // Reset to first page on new search
  };

  const handlePageChange = (newPage: number) => {
    setPage(newPage);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handlePageSizeChange = (newSize: number) => {
    setPageSize(newSize);
    setPage(1);
  };

  // Handle tag click from document cards/list items
  const handleTagClick = (tagName: string) => {
    // Find the tag ID from the tag name
    const tag = tagsData?.find((t) => t.name === tagName);
    if (tag) {
      toggleTag(tag.id);
    }
  };

  // Determine if mobile based on window width
  const [isMobile, setIsMobile] = useState(false);
  useEffect(() => {
    const checkMobile = () => {
      setIsMobile(window.innerWidth < 1024);
    };
    checkMobile();
    window.addEventListener('resize', checkMobile);
    return () => window.removeEventListener('resize', checkMobile);
  }, []);

  return (
    <div className="min-h-screen bg-gray-50 py-8">
      <div className="max-w-7xl mx-auto px-4">
        <div className="mb-6">
          <h1 className="text-3xl font-bold text-gray-900 mb-4">
            Search Documents
          </h1>
          <SearchInput
            value={searchQuery}
            onChange={setSearchQuery}
            onSearch={handleSearch}
            isLoading={isLoading}
          />
        </div>

        <div className="flex gap-6">
          {/* Filter Panel */}
          <FilterPanel
            filters={filters}
            onToggleCategory={toggleCategory}
            onToggleTag={toggleTag}
            onDateRangeChange={setDateRange}
            onClearFilters={clearFilters}
            isMobile={isMobile}
          />

          {/* Results Section */}
          <div className="flex-1">
            <div className="flex items-center justify-between mb-4">
              <div className="text-sm text-gray-600">
                {data?.pagination.totalResults !== undefined && (
                  <span>
                    {data.pagination.totalResults} result
                    {data.pagination.totalResults !== 1 ? 's' : ''} found
                  </span>
                )}
              </div>
              <ViewToggle value={viewMode} onChange={setViewMode} />
            </div>

            {/* Loading State */}
            {isLoading && (
              <div className="space-y-4">
                {[...Array(3)].map((_, i) => (
                  <div
                    key={i}
                    className="bg-white border border-gray-200 rounded-lg p-4 animate-pulse"
                  >
                    <div className="h-4 bg-gray-200 rounded w-3/4 mb-2" />
                    <div className="h-3 bg-gray-200 rounded w-full mb-2" />
                    <div className="h-3 bg-gray-200 rounded w-5/6" />
                  </div>
                ))}
              </div>
            )}

            {/* Results */}
            {!isLoading && data && (
              <>
                {data.results.length === 0 ? (
                  <div className="bg-white border border-gray-200 rounded-lg p-12 text-center">
                    <svg
                      className="mx-auto h-12 w-12 text-gray-400"
                      fill="none"
                      stroke="currentColor"
                      viewBox="0 0 24 24"
                    >
                      <path
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        strokeWidth={2}
                        d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z"
                      />
                    </svg>
                    <h3 className="mt-4 text-lg font-medium text-gray-900">
                      No documents found
                    </h3>
                    <p className="mt-2 text-sm text-gray-500">
                      Try adjusting your search terms or filters
                    </p>
                  </div>
                ) : (
                  <>
                    {viewMode === 'grid' ? (
                      <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
                        {data.results.map((doc) => (
                          <DocumentCard
                            key={doc.id}
                            document={doc}
                            onTagClick={handleTagClick}
                          />
                        ))}
                      </div>
                    ) : (
                      <div className="space-y-4">
                        {data.results.map((doc) => (
                          <DocumentListItem
                            key={doc.id}
                            document={doc}
                            onTagClick={handleTagClick}
                          />
                        ))}
                      </div>
                    )}

                    {data.pagination.totalPages > 1 && (
                      <Pagination
                        currentPage={data.pagination.page}
                        totalPages={data.pagination.totalPages}
                        pageSize={data.pagination.pageSize}
                        totalResults={data.pagination.totalResults}
                        onPageChange={handlePageChange}
                        onPageSizeChange={handlePageSizeChange}
                      />
                    )}
                  </>
                )}
              </>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}


