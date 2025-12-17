/**
 * In-memory storage for uploaded documents
 * In a real application, this would be replaced with a database
 */

import type { SearchResult } from '@/types/api';

// In-memory storage for uploaded documents
let uploadedDocuments: SearchResult[] = [];

/**
 * Get all uploaded documents
 */
export function getUploadedDocuments(): SearchResult[] {
  return [...uploadedDocuments];
}

/**
 * Add a new uploaded document
 */
export function addUploadedDocument(document: SearchResult): void {
  uploadedDocuments.push(document);
}

/**
 * Get all documents (mock + uploaded)
 */
export function getAllDocuments(): SearchResult[] {
  return [...uploadedDocuments];
}

