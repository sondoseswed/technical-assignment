/**
 * Document List Item Component
 * Displays document information in list/row format
 */

'use client';

import { format } from 'date-fns';
import type { SearchResult } from '@/types/api';
import Link from 'next/link';

interface DocumentListItemProps {
  document: SearchResult;
  onTagClick?: (tagName: string) => void;
}

export function DocumentListItem({ document, onTagClick }: DocumentListItemProps) {
  const formatDate = (dateString: string) => {
    try {
      return format(new Date(dateString), 'MMM d, yyyy');
    } catch {
      return dateString;
    }
  };

  const description = document.highlights?.description || document.description;
  const title = document.highlights?.title || document.title;

  return (
    <Link
      href={`/documents/${document.id}`}
      className="block bg-white border border-gray-200 rounded-lg p-4 hover:shadow-md transition-shadow"
    >
      <div className="flex items-start justify-between gap-4">
        <div className="flex-1 min-w-0">
          <h3
            className="text-lg font-semibold text-gray-900 mb-2"
            dangerouslySetInnerHTML={{ __html: title }}
          />
          <p
            className="text-sm text-gray-600 mb-3"
            dangerouslySetInnerHTML={{
              __html: description.substring(0, 150) + (description.length > 150 ? '...' : ''),
            }}
          />
          <div className="flex items-center gap-2 flex-wrap">
            <span className="inline-flex items-center px-2 py-1 bg-blue-100 text-blue-800 rounded-full text-xs font-medium">
              {document.category}
            </span>
            {document.tags.slice(0, 3).map((tag) => (
              <button
                key={tag}
                type="button"
                onClick={(e) => {
                  e.preventDefault();
                  e.stopPropagation();
                  onTagClick?.(tag);
                }}
                className="inline-flex items-center px-2 py-1 bg-gray-100 text-gray-700 rounded-full text-xs hover:bg-gray-200 transition-colors cursor-pointer"
              >
                {tag}
              </button>
            ))}
            {document.tags.length > 3 && (
              <span className="text-xs text-gray-500">
                +{document.tags.length - 3} more
              </span>
            )}
          </div>
        </div>
        <div className="text-right shrink-0">
          <p className="text-xs text-gray-500">{formatDate(document.createdAt)}</p>
        </div>
      </div>
    </Link>
  );
}


