import { NextResponse } from 'next/server';
import { mockDocuments } from '@/lib/mock-data';
import { getAllDocuments } from '@/lib/document-storage';

const allTags = [
  { id: 'tag-1', name: 'quarterly' },
  { id: 'tag-2', name: 'annual' },
  { id: 'tag-3', name: 'budget' },
  { id: 'tag-4', name: 'report' },
  { id: 'tag-5', name: 'policy' },
  { id: 'tag-6', name: 'meeting' },
  { id: 'tag-7', name: 'presentation' },
  { id: 'tag-8', name: 'analysis' },
  { id: 'tag-9', name: 'strategy' },
  { id: 'tag-10', name: 'compliance' },
];

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);
  const search = searchParams.get('search')?.toLowerCase();
  const limit = parseInt(searchParams.get('limit') || '20', 10);

  // Get all documents (mock + uploaded) to calculate real counts
  const allDocuments = [...mockDocuments, ...getAllDocuments()];

  // Calculate actual tag counts from documents
  const tagsWithCounts = allTags.map((tag) => {
    const count = allDocuments.filter((doc) =>
      doc.tags.includes(tag.name)
    ).length;
    return { ...tag, count };
  });

  let filteredTags = tagsWithCounts;

  if (search) {
    filteredTags = tagsWithCounts.filter((tag) =>
      tag.name.toLowerCase().includes(search)
    );
  }

  // Sort by count (popular first) and limit
  const sortedTags = filteredTags
    .sort((a, b) => (b.count || 0) - (a.count || 0))
    .slice(0, limit);

  return NextResponse.json(sortedTags);
}


