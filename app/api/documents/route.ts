/**
 * Mock API route for document upload
 * Validates the request and returns a success response
 */

import { NextResponse } from 'next/server';
import { addUploadedDocument } from '@/lib/document-storage';
import type { SearchResult } from '@/types/api';

const MAX_FILE_SIZE = 50 * 1024 * 1024; // 50MB
const ALLOWED_TYPES = [
  'application/pdf',
  'application/vnd.openxmlformats-officedocument.wordprocessingml.document', // DOCX
  'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet', // XLSX
  'image/png',
  'image/jpeg',
  'image/jpg',
];

export async function POST(request: Request) {
  try {
    const formData = await request.formData();
    const file = formData.get('file') as File | null;
    const title = formData.get('title') as string | null;
    const categoryId = formData.get('categoryId') as string | null;
    const departmentId = formData.get('departmentId') as string | null;
    const description = formData.get('description') as string | null;
    // Handle tags array - can come as tags[] or tags
    const tags = formData.getAll('tags[]').length > 0 
      ? formData.getAll('tags[]') 
      : formData.getAll('tags');

    // Debug logging (remove in production)
    console.log('Upload request received:', {
      hasFile: !!file,
      fileName: file?.name,
      fileSize: file?.size,
      fileType: file?.type,
      title,
      categoryId,
      departmentId,
      tagsCount: tags.length,
    });

    const errors: Record<string, string> = {};

    // Validate file
    if (!file) {
      errors.file = 'File is required';
    } else {
      if (file.size === 0) {
        errors.file = 'File is empty';
      } else if (file.size > MAX_FILE_SIZE) {
        errors.file = 'File size exceeds 50MB limit';
      } else if (file.type && !ALLOWED_TYPES.includes(file.type)) {
        // Check file extension as fallback if MIME type is not available
        const fileName = file.name.toLowerCase();
        const hasValidExtension = 
          fileName.endsWith('.pdf') ||
          fileName.endsWith('.docx') ||
          fileName.endsWith('.xlsx') ||
          fileName.endsWith('.png') ||
          fileName.endsWith('.jpg') ||
          fileName.endsWith('.jpeg');
        
        if (!hasValidExtension) {
          errors.file = 'Invalid file type. Allowed: PDF, DOCX, XLSX, PNG, JPG, JPEG';
        }
      }
    }

    // Validate title
    if (!title || title.trim().length === 0) {
      errors.title = 'Title is required';
    } else if (title.length > 200) {
      errors.title = 'Title must be 200 characters or less';
    }

    // Validate category
    if (!categoryId) {
      errors.categoryId = 'Category is required';
    }

    // Validate department
    if (!departmentId) {
      errors.departmentId = 'Department is required';
    }

    if (Object.keys(errors).length > 0) {
      console.log('Validation errors:', errors);
      return NextResponse.json(
        {
          error: 'Validation failed',
          details: errors,
        },
        { status: 400 }
      );
    }

    // Map categoryId to category name
    const categoryMap: Record<string, string> = {
      '1': 'Finance',
      '2': 'HR',
      '3': 'Engineering',
      '4': 'Legal',
      '5': 'Marketing',
    };

    // Map tag IDs to tag names
    const tagMap: Record<string, string> = {
      'tag-1': 'quarterly',
      'tag-2': 'annual',
      'tag-3': 'budget',
      'tag-4': 'report',
      'tag-5': 'policy',
      'tag-6': 'meeting',
      'tag-7': 'presentation',
      'tag-8': 'analysis',
      'tag-9': 'strategy',
      'tag-10': 'compliance',
    };

    const categoryName = categoryMap[categoryId] || 'Other';
    const tagNames = Array.isArray(tags)
      ? tags.map((tagId) => tagMap[tagId]).filter((name): name is string => !!name)
      : [];

    // Create document object for storage
    const document: SearchResult = {
      id: `doc-${Date.now()}`,
      title: title!,
      description: description || '',
      category: categoryName,
      tags: tagNames,
      createdAt: new Date().toISOString(),
    };

    // Store the document
    addUploadedDocument(document);

    const response = {
      id: document.id,
      title: document.title,
      message: 'Document uploaded successfully',
    };

    console.log('Upload successful:', response);
    return NextResponse.json(response, { status: 201 });
  } catch (error) {
    console.error('Upload error:', error);
    return NextResponse.json(
      {
        error: 'Upload failed',
        details: { general: error instanceof Error ? error.message : 'An unexpected error occurred' },
      },
      { status: 500 }
    );
  }
}


