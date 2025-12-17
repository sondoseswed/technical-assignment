/**
 * Mock API route for categories
 * Returns sample data matching the OpenAPI specification
 * 
 * Root cause: documentCount was hardcoded (234) and didn't match actual document counts (2).
 * Solution: Calculate actual counts from mock documents to show accurate numbers.
 */

import { NextResponse } from 'next/server';
import { mockDocuments } from '@/lib/mock-data';
import { getAllDocuments } from '@/lib/document-storage';

const categoryDefinitions = [
  { id: '1', name: 'Finance' },
  { id: '2', name: 'HR' },
  { id: '3', name: 'Engineering' },
  { id: '4', name: 'Legal' },
  { id: '5', name: 'Marketing' },
];

export async function GET() {
  // Calculate actual document counts from mock documents + uploaded documents
  // This ensures the count shown in UI matches the actual filtered results
  const allDocuments = [...mockDocuments, ...getAllDocuments()];
  const categories = categoryDefinitions.map((cat) => ({
    ...cat,
    documentCount: allDocuments.filter((doc) => doc.category === cat.name).length,
  }));

  return NextResponse.json(categories);
}


