/**
 * Main Upload Wizard Component
 * Orchestrates the multi-step wizard flow
 * Separates UI from business logic by using custom hooks
 */

'use client';

import { useState, useRef } from 'react';
import { useUploadWizard } from '../hooks/use-upload-wizard';
import { StepIndicator } from './step-indicator';
import { Step1FileSelection } from './step-1-file-selection';
import { Step2Metadata } from './step-2-metadata';
import { Step3Review } from './step-3-review';
import { Button } from '@/components/ui/button';
import { useUploadDocument } from '@/lib/api/hooks';
import { useToast } from '@/components/ui/toast';
import { useRouter } from 'next/navigation';
import type { MetadataFormData } from './step-2-metadata';

export function UploadWizard() {
  const router = useRouter();
  const { showToast, ToastComponent } = useToast();
  const uploadMutation = useUploadDocument();
  const step2FormRef = useRef<{ validate: () => Promise<boolean> }>(null);

  const {
    currentStep,
    data,
    addFiles,
    removeFile,
    updateData,
    nextStep,
    prevStep,
    goToStep,
    reset,
  } = useUploadWizard();

  const handleFilesSelected = (files: File[]) => {
    const errors = addFiles(files);
    if (errors.length > 0) {
      showToast(errors.join(', '), 'error');
    }
  };

  const handleMetadataSubmit = (metadata: MetadataFormData) => {
    updateData(metadata);
    nextStep();
  };

  const handleSubmit = async () => {
    if (data.files.length === 0) {
      showToast('Please select at least one file', 'error');
      return;
    }

    try {
      // Create FormData for each file
      // For simplicity, we'll upload the first file (can be extended for multiple)
      const formData = new FormData();
      formData.append('file', data.files[0].file);
      formData.append('title', data.title);
      if (data.description) {
        formData.append('description', data.description);
      }
      formData.append('categoryId', data.categoryId);
      formData.append('departmentId', data.departmentId);
      if (data.tags && data.tags.length > 0) {
        data.tags.forEach((tag) => {
          formData.append('tags[]', tag);
        });
      }

      // Debug logging
      console.log('Submitting upload:', {
        fileName: data.files[0].file.name,
        fileSize: data.files[0].file.size,
        fileType: data.files[0].file.type,
        title: data.title,
        categoryId: data.categoryId,
        departmentId: data.departmentId,
        tagsCount: data.tags?.length || 0,
      });

      await uploadMutation.mutateAsync(formData);
      showToast('Document uploaded successfully!', 'success');
      reset();
      router.push('/search');
    } catch (error: any) {
      console.error('Upload error:', error);
      const errorMessage =
        error.details && Object.values(error.details).length > 0
          ? Object.values(error.details).join(', ')
          : error.message || 'Upload failed';
      showToast(errorMessage, 'error');
    }
  };

  return (
    <div className="min-h-screen bg-gray-50 py-8">
      {ToastComponent}
      <div className="max-w-4xl mx-auto px-4">
        <div className="bg-white rounded-lg shadow-sm p-8">
          <StepIndicator
            currentStep={currentStep}
            onStepClick={goToStep}
          />

          <div className="mt-8">
            {currentStep === 1 && (
              <Step1FileSelection
                files={data.files}
                onFilesSelected={handleFilesSelected}
                onRemoveFile={removeFile}
              />
            )}

            {currentStep === 2 && (
              <Step2Metadata
                ref={step2FormRef}
                initialData={{
                  title: data.title,
                  description: data.description,
                  categoryId: data.categoryId,
                  departmentId: data.departmentId,
                  tags: data.tags,
                }}
                onSubmit={handleMetadataSubmit}
              />
            )}

            {currentStep === 3 && (
              <Step3Review
                files={data.files}
                metadata={{
                  title: data.title,
                  description: data.description,
                  categoryId: data.categoryId,
                  departmentId: data.departmentId,
                  tags: data.tags,
                }}
                onEdit={goToStep}
                onSubmit={handleSubmit}
                isSubmitting={uploadMutation.isPending}
              />
            )}
          </div>

          <div className="mt-8 flex justify-between">
            <Button
              type="button"
              variant="outline"
              onClick={prevStep}
              disabled={currentStep === 1}
            >
              Back
            </Button>
            {currentStep < 3 && (
              <Button
                type="button"
                onClick={async () => {
                  if (currentStep === 1) {
                    if (data.files.length === 0) {
                      showToast('Please select at least one file', 'error');
                      return;
                    }
                    nextStep();
                  } else if (currentStep === 2) {
                    // Trigger form validation for step 2
                    if (step2FormRef.current) {
                      const isValid = await step2FormRef.current.validate();
                      if (isValid) {
                        nextStep();
                      }
                    } else {
                      nextStep();
                    }
                  }
                }}
              >
                Next
              </Button>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}


