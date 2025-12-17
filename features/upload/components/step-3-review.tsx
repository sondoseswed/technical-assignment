/**
 * Step 3: Review & Submit
 * Displays summary of selected files and metadata for review
 */

'use client';

import { useCategories, useDepartments, useTags } from '@/lib/api/hooks';
import { Button } from '@/components/ui/button';
import type { UploadFile } from '../hooks/use-upload-wizard';
import type { MetadataFormData } from './step-2-metadata';

interface Step3Props {
  files: UploadFile[];
  metadata: MetadataFormData;
  onEdit: (step: number) => void;
  onSubmit: () => void;
  isSubmitting: boolean;
}

export function Step3Review({
  files,
  metadata,
  onEdit,
  onSubmit,
  isSubmitting,
}: Step3Props) {
  const { data: categories } = useCategories();
  const { data: departments } = useDepartments();
  const { data: allTags } = useTags();

  const category = categories?.find((c) => c.id === metadata.categoryId);
  const department = departments?.find((d) => d.id === metadata.departmentId);
  const selectedTags = allTags?.filter((tag) =>
    metadata.tags?.includes(tag.id)
  );

  const formatFileSize = (bytes: number): string => {
    if (bytes < 1024) return bytes + ' B';
    if (bytes < 1024 * 1024) return (bytes / 1024).toFixed(2) + ' KB';
    return (bytes / (1024 * 1024)).toFixed(2) + ' MB';
  };

  return (
    <div className="w-full max-w-2xl mx-auto">
      <h2 className="text-2xl font-bold text-gray-900 mb-2">
        Review & Submit
      </h2>
      <p className="text-gray-600 mb-6">
        Please review your information before submitting.
      </p>

      <div className="space-y-6">
        {/* Files Section */}
        <div className="bg-white border border-gray-200 rounded-lg p-4">
          <div className="flex items-center justify-between mb-3">
            <h3 className="text-lg font-semibold text-gray-900">Files</h3>
            <Button
              type="button"
              variant="ghost"
              size="sm"
              onClick={() => onEdit(1)}
            >
              Edit
            </Button>
          </div>
          <div className="space-y-2">
            {files.map(({ file, id }) => (
              <div
                key={id}
                className="flex items-center justify-between p-2 bg-gray-50 rounded"
              >
                <div className="flex-1 min-w-0">
                  <p className="text-sm font-medium text-gray-900 truncate">
                    {file.name}
                  </p>
                  <p className="text-xs text-gray-500">
                    {formatFileSize(file.size)}
                  </p>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Metadata Section */}
        <div className="bg-white border border-gray-200 rounded-lg p-4">
          <div className="flex items-center justify-between mb-3">
            <h3 className="text-lg font-semibold text-gray-900">Metadata</h3>
            <Button
              type="button"
              variant="ghost"
              size="sm"
              onClick={() => onEdit(2)}
            >
              Edit
            </Button>
          </div>
          <div className="space-y-3">
            <div>
              <p className="text-xs font-medium text-gray-500 uppercase">
                Title
              </p>
              <p className="text-sm text-gray-900 mt-1">{metadata.title}</p>
            </div>

            {metadata.description && (
              <div>
                <p className="text-xs font-medium text-gray-500 uppercase">
                  Description
                </p>
                <p className="text-sm text-gray-900 mt-1">
                  {metadata.description}
                </p>
              </div>
            )}

            <div>
              <p className="text-xs font-medium text-gray-500 uppercase">
                Category
              </p>
              <p className="text-sm text-gray-900 mt-1">{category?.name}</p>
            </div>

            <div>
              <p className="text-xs font-medium text-gray-500 uppercase">
                Department
              </p>
              <p className="text-sm text-gray-900 mt-1">{department?.name}</p>
            </div>

            {selectedTags && selectedTags.length > 0 && (
              <div>
                <p className="text-xs font-medium text-gray-500 uppercase">
                  Tags
                </p>
                <div className="flex flex-wrap gap-2 mt-1">
                  {selectedTags.map((tag) => (
                    <span
                      key={tag.id}
                      className="inline-flex items-center px-2 py-1 bg-blue-100 text-blue-800 rounded-full text-xs"
                    >
                      {tag.name}
                    </span>
                  ))}
                </div>
              </div>
            )}
          </div>
        </div>

        {/* Submit Button */}
        <div className="flex justify-end">
          <Button
            type="button"
            onClick={onSubmit}
            disabled={isSubmitting}
            size="lg"
          >
            {isSubmitting ? 'Uploading...' : 'Submit'}
          </Button>
        </div>
      </div>
    </div>
  );
}


