/**
 * Step 2: Metadata Entry
 * Form for entering document metadata
 * Uses React Hook Form for validation and state management
 */

'use client';

import React from 'react';
import { useForm, Controller } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Select } from '@/components/ui/select';
import { useCategories, useDepartments, useTags } from '@/lib/api/hooks';
import { useState, useEffect } from 'react';

const metadataSchema = z.object({
  title: z.string().min(1, 'Title is required').max(200, 'Title must be 200 characters or less'),
  description: z.string().max(2000, 'Description must be 2000 characters or less').optional(),
  categoryId: z.string().min(1, 'Category is required'),
  departmentId: z.string().min(1, 'Department is required'),
  tags: z.array(z.string()).optional(),
});

export type MetadataFormData = z.infer<typeof metadataSchema>;

interface Step2Props {
  initialData: {
    title: string;
    description: string;
    categoryId: string;
    departmentId: string;
    tags: string[];
  };
  onSubmit: (data: MetadataFormData) => void;
  formRef?: React.RefObject<{ validate: () => Promise<boolean> }>;
}

export const Step2Metadata = React.forwardRef<
  { validate: () => Promise<boolean> },
  Step2Props
>(({ initialData, onSubmit }, ref) => {
  const { data: categories } = useCategories();
  const { data: departments } = useDepartments();
  const [tagSearch, setTagSearch] = useState('');
  const { data: tags } = useTags(tagSearch || undefined);

  const {
    register,
    handleSubmit,
    control,
    watch,
    setValue,
    trigger,
    getValues,
    formState: { errors },
  } = useForm<MetadataFormData>({
    resolver: zodResolver(metadataSchema),
    defaultValues: initialData,
  });

  const titleValue = watch('title');
  const descriptionValue = watch('description');
  const selectedTags = watch('tags') || [];

  const handleFormSubmit = (data: MetadataFormData) => {
    onSubmit(data);
  };

  // Expose validation function to parent via ref
  React.useImperativeHandle(ref, () => ({
    validate: async () => {
      const isValid = await trigger();
      if (isValid) {
        onSubmit(getValues());
      }
      return isValid;
    },
  }));

  const toggleTag = (tagId: string) => {
    const currentTags = watch('tags') || [];
    const newTags = currentTags.includes(tagId)
      ? currentTags.filter((id) => id !== tagId)
      : [...currentTags, tagId];
    setValue('tags', newTags);
  };

  return (
    <div className="w-full max-w-2xl mx-auto">
      <h2 className="text-2xl font-bold text-gray-900 mb-2">
        Enter Metadata
      </h2>
      <p className="text-gray-600 mb-6">
        Provide information about the document(s) you're uploading.
      </p>

      <form onSubmit={handleSubmit(handleFormSubmit)} className="space-y-6">
        <div>
          <Input
            label="Title *"
            {...register('title')}
            error={errors.title?.message}
            maxLength={200}
          />
          <p className="mt-1 text-xs text-gray-500">
            {titleValue?.length || 0}/200 characters
          </p>
        </div>

        <div>
          <Textarea
            label="Description"
            {...register('description')}
            error={errors.description?.message}
            rows={4}
            maxLength={2000}
          />
          <p className="mt-1 text-xs text-gray-500">
            {descriptionValue?.length || 0}/2000 characters
          </p>
        </div>

        <Controller
          name="categoryId"
          control={control}
          render={({ field }) => (
            <Select
              label="Category *"
              {...field}
              error={errors.categoryId?.message}
              options={
                categories?.map((cat) => ({
                  value: cat.id,
                  label: `${cat.name} (${cat.documentCount || 0} documents)`,
                })) || []
              }
            />
          )}
        />

        <Controller
          name="departmentId"
          control={control}
          render={({ field }) => (
            <Select
              label="Department *"
              {...field}
              error={errors.departmentId?.message}
              options={
                departments?.map((dept) => ({
                  value: dept.id,
                  label: dept.name,
                })) || []
              }
            />
          )}
        />

        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">
            Tags
          </label>
          <Input
            placeholder="Search tags..."
            value={tagSearch}
            onChange={(e) => setTagSearch(e.target.value)}
            className="mb-2"
          />
          <div className="flex flex-wrap gap-2 min-h-[60px] p-2 border border-gray-300 rounded-lg">
            {selectedTags.length === 0 && (
              <p className="text-sm text-gray-400">No tags selected</p>
            )}
            {tags
              ?.filter((tag) => selectedTags.includes(tag.id))
              .map((tag) => (
                <span
                  key={tag.id}
                  className="inline-flex items-center gap-1 px-3 py-1 bg-blue-100 text-blue-800 rounded-full text-sm"
                >
                  {tag.name}
                  <button
                    type="button"
                    onClick={() => toggleTag(tag.id)}
                    className="hover:text-blue-900"
                  >
                    ×
                  </button>
                </span>
              ))}
          </div>
          <div className="mt-2 space-y-1 max-h-32 overflow-y-auto">
            {tags
              ?.filter((tag) => !selectedTags.includes(tag.id))
              .slice(0, 10)
              .map((tag) => (
                <button
                  key={tag.id}
                  type="button"
                  onClick={() => toggleTag(tag.id)}
                  className="block w-full text-left px-2 py-1 text-sm text-gray-700 hover:bg-gray-100 rounded"
                >
                  + {tag.name} {tag.count && `(${tag.count})`}
                </button>
              ))}
          </div>
        </div>

        <button type="submit" className="hidden" />
      </form>
    </div>
  );
});

Step2Metadata.displayName = 'Step2Metadata';


