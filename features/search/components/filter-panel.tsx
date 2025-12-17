/**
 * Filter Panel Component
 * Collapsible on mobile/tablet, sidebar on desktop
 */

'use client';

import { useState } from 'react';
import { useCategories, useTags } from '@/lib/api/hooks';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import type { SearchFilters } from '../hooks/use-search-filters';

interface FilterPanelProps {
  filters: SearchFilters;
  onToggleCategory: (id: string) => void;
  onToggleTag: (id: string) => void;
  onDateRangeChange: (from?: string, to?: string) => void;
  onClearFilters: () => void;
  isMobile?: boolean;
}

export function FilterPanel({
  filters,
  onToggleCategory,
  onToggleTag,
  onDateRangeChange,
  onClearFilters,
  isMobile = false,
}: FilterPanelProps) {
  const [isOpen, setIsOpen] = useState(!isMobile);
  const [tagSearch, setTagSearch] = useState('');
  const { data: categories } = useCategories();
  const { data: tags } = useTags(tagSearch || undefined);

  const hasActiveFilters =
    filters.categories.length > 0 ||
    filters.tags.length > 0 ||
    filters.dateRange.from ||
    filters.dateRange.to;

  const quickDateOptions = [
    { label: 'Last 7 days', days: 7 },
    { label: 'Last 30 days', days: 30 },
    { label: 'This year', year: new Date().getFullYear() },
  ];

  const applyQuickDate = (option: typeof quickDateOptions[0]) => {
    const today = new Date();
    if (option.days) {
      const from = new Date(today);
      from.setDate(from.getDate() - option.days);
      onDateRangeChange(from.toISOString().split('T')[0], today.toISOString().split('T')[0]);
    } else if (option.year) {
      onDateRangeChange(`${option.year}-01-01`, `${option.year}-12-31`);
    }
  };

  const panelContent = (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h3 className="text-lg font-semibold text-gray-900">Filters</h3>
        {hasActiveFilters && (
          <Button
            type="button"
            variant="ghost"
            size="sm"
            onClick={onClearFilters}
          >
            Clear All
          </Button>
        )}
      </div>

      {/* Categories */}
      <div>
        <h4 className="text-sm font-medium text-gray-700 mb-2">Category</h4>
        <div className="space-y-2 max-h-48 overflow-y-auto">
          {categories?.map((category) => (
            <label
              key={category.id}
              className="flex items-center space-x-2 cursor-pointer hover:bg-gray-50 p-2 rounded"
            >
              <input
                type="checkbox"
                checked={filters.categories.includes(category.id)}
                onChange={() => onToggleCategory(category.id)}
                className="rounded border-gray-300 text-blue-600 focus:ring-blue-500"
              />
              <span className="text-sm text-gray-700">
                {category.name}
                {category.documentCount !== undefined && (
                  <span className="text-gray-500 ml-1">
                    ({category.documentCount})
                  </span>
                )}
              </span>
            </label>
          ))}
        </div>
      </div>

      {/* Tags */}
      <div>
        <h4 className="text-sm font-medium text-gray-700 mb-2">Tags</h4>
        <Input
          placeholder="Search tags..."
          value={tagSearch}
          onChange={(e) => setTagSearch(e.target.value)}
          className="mb-2"
        />
        <div className="space-y-1 max-h-48 overflow-y-auto">
          {tags?.slice(0, 10).map((tag) => (
            <label
              key={tag.id}
              className="flex items-center space-x-2 cursor-pointer hover:bg-gray-50 p-2 rounded"
            >
              <input
                type="checkbox"
                checked={filters.tags.includes(tag.id)}
                onChange={() => onToggleTag(tag.id)}
                className="rounded border-gray-300 text-blue-600 focus:ring-blue-500"
              />
              <span className="text-sm text-gray-700">
                {tag.name}
                {tag.count !== undefined && (
                  <span className="text-gray-500 ml-1">({tag.count})</span>
                )}
              </span>
            </label>
          ))}
        </div>
      </div>

      {/* Date Range */}
      <div>
        <h4 className="text-sm font-medium text-gray-700 mb-2">Date Range</h4>
        <div className="space-y-2">
          <div className="flex flex-wrap gap-2 mb-2">
            {quickDateOptions.map((option) => (
              <Button
                key={option.label}
                type="button"
                variant="outline"
                size="sm"
                onClick={() => applyQuickDate(option)}
              >
                {option.label}
              </Button>
            ))}
          </div>
          <div className="grid grid-cols-2 gap-2">
            <div>
              <label className="block text-xs text-gray-600 mb-1">From</label>
              <Input
                type="date"
                value={filters.dateRange.from || ''}
                onChange={(e) =>
                  onDateRangeChange(
                    e.target.value || undefined,
                    filters.dateRange.to
                  )
                }
              />
            </div>
            <div>
              <label className="block text-xs text-gray-600 mb-1">To</label>
              <Input
                type="date"
                value={filters.dateRange.to || ''}
                onChange={(e) =>
                  onDateRangeChange(
                    filters.dateRange.from,
                    e.target.value || undefined
                  )
                }
              />
            </div>
          </div>
        </div>
      </div>
    </div>
  );

  if (isMobile) {
    return (
      <div className="lg:hidden mb-4">
        <Button
          type="button"
          variant="outline"
          onClick={() => setIsOpen(!isOpen)}
          className="w-full"
        >
          {isOpen ? 'Hide Filters' : 'Show Filters'}
        </Button>
        {isOpen && (
          <div className="mt-4 p-4 bg-white border border-gray-200 rounded-lg">
            {panelContent}
          </div>
        )}
      </div>
    );
  }

  return (
    <div className="hidden lg:block w-64 flex-shrink-0">
      <div className="bg-white border border-gray-200 rounded-lg p-4 sticky top-4">
        {panelContent}
      </div>
    </div>
  );
}


