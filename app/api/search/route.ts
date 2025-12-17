import { NextResponse } from 'next/server';
import { mockDocuments } from '@/lib/mock-data';
import { getAllDocuments } from '@/lib/document-storage';


function highlightText(text: string, query: string): string {
  if (!query) return text;
  const regex = new RegExp(`(${query})`, 'gi');
  return text.replace(regex, '<em>$1</em>');
}

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const {
      query = '',
      filters = {},
      sort = { field: 'relevance', order: 'desc' },
      page = 1,
      pageSize = 20,
    } = body;

    // Combine mock documents with uploaded documents
    const uploadedDocs = getAllDocuments();
    let results = [...mockDocuments, ...uploadedDocs];

    // Debug logging
    console.log('Search request:', {
      query,
      filters,
      mockDocsCount: mockDocuments.length,
      uploadedDocsCount: uploadedDocs.length,
      totalDocsCount: results.length,
      uploadedDocTitles: uploadedDocs.map(d => d.title),
    });

    // Apply text search
    if (query) {
      const queryLower = query.toLowerCase().trim();
      const beforeFilterCount = results.length;
      results = results.filter(
        (doc) => {
          const titleMatch = doc.title.toLowerCase().includes(queryLower);
          const descMatch = doc.description?.toLowerCase().includes(queryLower);
          const tagMatch = doc.tags.some((tag) => tag.toLowerCase().includes(queryLower));
          return titleMatch || descMatch || tagMatch;
        }
      );
      console.log('Text search filter:', {
        query: queryLower,
        beforeFilter: beforeFilterCount,
        afterFilter: results.length,
        matchingTitles: results.map(d => d.title),
      });
    }

    // Apply category filter
    if (filters.categories && filters.categories.length > 0) {
      results = results.filter((doc) =>
        filters.categories.includes(doc.category)
      );
    }

    // Apply tag filter
    if (filters.tags && filters.tags.length > 0) {
      results = results.filter((doc) =>
        filters.tags.some((tag: string) => doc.tags.includes(tag))
      );
    }

    // Apply date range filter
    if (filters.dateRange) {
      const fromDate = filters.dateRange.from
        ? new Date(filters.dateRange.from)
        : null;
      const toDate = filters.dateRange.to
        ? new Date(filters.dateRange.to)
        : null;

      results = results.filter((doc) => {
        const docDate = new Date(doc.createdAt);
        if (fromDate && docDate < fromDate) return false;
        if (toDate && docDate > toDate) return false;
        return true;
      });
    }

    // Apply sorting
    if (sort.field === 'date') {
      results.sort((a, b) => {
        const dateA = new Date(a.createdAt).getTime();
        const dateB = new Date(b.createdAt).getTime();
        return sort.order === 'asc' ? dateA - dateB : dateB - dateA;
      });
    } else if (sort.field === 'title') {
      results.sort((a, b) => {
        const comparison = a.title.localeCompare(b.title);
        return sort.order === 'asc' ? comparison : -comparison;
      });
    }
    // 'relevance' is default (already filtered by query)

    // Add highlights
    const resultsWithHighlights = results.map((doc) => ({
      ...doc,
      highlights: query
        ? {
            title: highlightText(doc.title, query),
            description: highlightText(
              doc.description.substring(0, 150),
              query
            ),
          }
        : undefined,
    }));

    // Paginate
    const totalResults = resultsWithHighlights.length;
    const totalPages = Math.ceil(totalResults / pageSize);
    const startIndex = (page - 1) * pageSize;
    const paginatedResults = resultsWithHighlights.slice(
      startIndex,
      startIndex + pageSize
    );

    return NextResponse.json({
      results: paginatedResults,
      pagination: {
        page,
        pageSize,
        totalResults,
        totalPages,
      },
    });
  } catch (error) {
    return NextResponse.json(
      {
        error: 'Search failed',
        details: { general: 'An unexpected error occurred' },
      },
      { status: 500 }
    );
  }
}


